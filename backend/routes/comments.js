const express = require('express');
const { pool } = require('../db/connection');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// Helper: check read access to presentation
async function canAccessPresentation(presentationId, userId) {
  const pres = await pool.query('SELECT * FROM presentations WHERE id = $1', [presentationId]);
  if (pres.rows.length === 0) return false;
  if (pres.rows[0].is_public) return true;
  if (!userId) return false;
  if (pres.rows[0].user_id === userId) return true;

  const collab = await pool.query(
    'SELECT id FROM collaborators WHERE presentation_id = $1 AND user_id = $2 AND accepted = true',
    [presentationId, userId]
  );
  return collab.rows.length > 0;
}

// GET /presentations/:presentationId/comments
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { presentationId } = req.params;
    const userId = req.user?.id;

    const canAccess = await canAccessPresentation(presentationId, userId);
    if (!canAccess) return res.status(403).json({ error: 'Access denied' });

    const result = await pool.query(
      `SELECT c.*,
        json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'avatar_url', u.avatar_url) as author
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.presentation_id = $1
       ORDER BY c.created_at ASC`,
      [presentationId]
    );

    // Build threaded structure
    const comments = result.rows;
    const roots = comments.filter(c => !c.parent_id);
    const replies = comments.filter(c => c.parent_id);

    const threaded = roots.map(root => ({
      ...root,
      replies: replies.filter(r => r.parent_id === root.id)
    }));

    res.json({ comments: threaded, total: comments.length });
  } catch (err) {
    next(err);
  }
});

// POST /presentations/:presentationId/comments
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId } = req.params;
    const { slide_index, x_percent, y_percent, content, parent_id } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment content is required' });
    }
    if (slide_index === undefined || slide_index === null) {
      return res.status(400).json({ error: 'Slide index is required' });
    }

    const canAccess = await canAccessPresentation(presentationId, req.user.id);
    if (!canAccess) return res.status(403).json({ error: 'Access denied' });

    // Validate parent exists if replying
    if (parent_id) {
      const parent = await pool.query(
        'SELECT id FROM comments WHERE id = $1 AND presentation_id = $2',
        [parent_id, presentationId]
      );
      if (parent.rows.length === 0) {
        return res.status(400).json({ error: 'Parent comment not found' });
      }
    }

    const result = await pool.query(
      `INSERT INTO comments (presentation_id, user_id, slide_index, x_percent, y_percent, content, parent_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [presentationId, req.user.id, slide_index, x_percent || null, y_percent || null, content.trim(), parent_id || null]
    );

    const comment = result.rows[0];

    // Get author info
    const withAuthor = await pool.query(
      `SELECT c.*, json_build_object('id', u.id, 'name', u.name, 'email', u.email, 'avatar_url', u.avatar_url) as author
       FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = $1`,
      [comment.id]
    );

    res.status(201).json({ comment: { ...withAuthor.rows[0], replies: [] } });
  } catch (err) {
    next(err);
  }
});

// PUT /presentations/:presentationId/comments/:commentId
router.put('/:commentId', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId, commentId } = req.params;
    const { content, resolved } = req.body;

    const existing = await pool.query(
      'SELECT * FROM comments WHERE id = $1 AND presentation_id = $2',
      [commentId, presentationId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const comment = existing.rows[0];

    // Only author can edit content; owner/editor can resolve
    if (content !== undefined && comment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Cannot edit another user\'s comment' });
    }

    const result = await pool.query(
      `UPDATE comments SET
        content = COALESCE($1, content),
        resolved = COALESCE($2, resolved),
        updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [content || null, resolved ?? null, commentId]
    );

    res.json({ comment: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /presentations/:presentationId/comments/:commentId
router.delete('/:commentId', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId, commentId } = req.params;

    // Check ownership
    const pres = await pool.query('SELECT user_id FROM presentations WHERE id = $1', [presentationId]);
    if (pres.rows.length === 0) return res.status(404).json({ error: 'Presentation not found' });

    const comment = await pool.query(
      'SELECT user_id FROM comments WHERE id = $1 AND presentation_id = $2',
      [commentId, presentationId]
    );
    if (comment.rows.length === 0) return res.status(404).json({ error: 'Comment not found' });

    const isPresentationOwner = pres.rows[0].user_id === req.user.id;
    const isCommentAuthor = comment.rows[0].user_id === req.user.id;

    if (!isPresentationOwner && !isCommentAuthor) {
      return res.status(403).json({ error: 'Not authorized to delete this comment' });
    }

    await pool.query('DELETE FROM comments WHERE id = $1', [commentId]);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
