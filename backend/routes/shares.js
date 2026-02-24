const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

// GET /presentations/:presentationId/collaborators
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId } = req.params;

    const pres = await pool.query('SELECT user_id FROM presentations WHERE id = $1', [presentationId]);
    if (pres.rows.length === 0) return res.status(404).json({ error: 'Presentation not found' });
    if (pres.rows[0].user_id !== req.user.id) return res.status(403).json({ error: 'Only the owner can manage collaborators' });

    const collabs = await pool.query(
      `SELECT c.*, u.name, u.email as user_email, u.avatar_url
       FROM collaborators c LEFT JOIN users u ON c.user_id = u.id
       WHERE c.presentation_id = $1 ORDER BY c.created_at ASC`,
      [presentationId]
    );

    const pending = await pool.query(
      'SELECT * FROM pending_invites WHERE presentation_id = $1',
      [presentationId]
    );

    res.json({ collaborators: collabs.rows, pending_invites: pending.rows });
  } catch (err) {
    next(err);
  }
});

// POST /presentations/:presentationId/collaborators - invite user
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId } = req.params;
    const { email, permission = 'view' } = req.body;

    if (!email) return res.status(400).json({ error: 'Email is required' });
    if (!['view', 'comment', 'edit'].includes(permission)) {
      return res.status(400).json({ error: 'Permission must be view, comment, or edit' });
    }

    const pres = await pool.query('SELECT * FROM presentations WHERE id = $1', [presentationId]);
    if (pres.rows.length === 0) return res.status(404).json({ error: 'Presentation not found' });
    if (pres.rows[0].user_id !== req.user.id) return res.status(403).json({ error: 'Only the owner can invite collaborators' });

    const normalizedEmail = email.toLowerCase();
    const token = uuidv4();

    // Check if user exists
    const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);

    if (userResult.rows.length > 0) {
      const invitedUser = userResult.rows[0];

      if (invitedUser.id === req.user.id) {
        return res.status(400).json({ error: 'Cannot invite yourself' });
      }

      // Add or update collaborator
      await pool.query(
        `INSERT INTO collaborators (presentation_id, user_id, invited_email, permission, invite_token, accepted)
         VALUES ($1, $2, $3, $4, $5, true)
         ON CONFLICT (presentation_id, user_id) DO UPDATE SET permission = $4`,
        [presentationId, invitedUser.id, normalizedEmail, permission, token]
      );

      res.json({ message: 'Collaborator added', status: 'active' });
    } else {
      // User doesn't have account - create pending invite
      await pool.query(
        `INSERT INTO pending_invites (email, presentation_id, permission, token)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT DO NOTHING`,
        [normalizedEmail, presentationId, permission, token]
      );

      // In a real app, send email here
      const inviteUrl = `${process.env.FRONTEND_URL}/join/${token}`;

      res.json({
        message: 'Invitation sent',
        status: 'pending',
        invite_url: inviteUrl,
        note: 'User will get access when they create an account'
      });
    }
  } catch (err) {
    next(err);
  }
});

// PUT /presentations/:presentationId/collaborators/:collaboratorId - update permission
router.put('/:collaboratorId', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId, collaboratorId } = req.params;
    const { permission } = req.body;

    if (!['view', 'comment', 'edit'].includes(permission)) {
      return res.status(400).json({ error: 'Invalid permission' });
    }

    const pres = await pool.query('SELECT user_id FROM presentations WHERE id = $1', [presentationId]);
    if (pres.rows.length === 0) return res.status(404).json({ error: 'Presentation not found' });
    if (pres.rows[0].user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

    const result = await pool.query(
      'UPDATE collaborators SET permission = $1 WHERE id = $2 AND presentation_id = $3 RETURNING *',
      [permission, collaboratorId, presentationId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Collaborator not found' });
    res.json({ collaborator: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /presentations/:presentationId/collaborators/:collaboratorId - remove collaborator
router.delete('/:collaboratorId', authenticateToken, async (req, res, next) => {
  try {
    const { presentationId, collaboratorId } = req.params;

    const pres = await pool.query('SELECT user_id FROM presentations WHERE id = $1', [presentationId]);
    if (pres.rows.length === 0) return res.status(404).json({ error: 'Presentation not found' });

    // Owner can remove anyone; collaborators can remove themselves
    const isOwner = pres.rows[0].user_id === req.user.id;

    const collab = await pool.query(
      'SELECT * FROM collaborators WHERE id = $1 AND presentation_id = $2',
      [collaboratorId, presentationId]
    );

    if (collab.rows.length === 0) return res.status(404).json({ error: 'Collaborator not found' });

    if (!isOwner && collab.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await pool.query('DELETE FROM collaborators WHERE id = $1', [collaboratorId]);
    res.json({ message: 'Collaborator removed' });
  } catch (err) {
    next(err);
  }
});

// GET /join/:token - get info about invite
router.get('/join/:token', async (req, res, next) => {
  try {
    const { token } = req.params;

    // Check pending invites
    const pending = await pool.query(
      `SELECT pi.*, p.title as presentation_title, u.name as owner_name
       FROM pending_invites pi
       JOIN presentations p ON pi.presentation_id = p.id
       JOIN users u ON p.user_id = u.id
       WHERE pi.token = $1`,
      [token]
    );

    if (pending.rows.length > 0) {
      return res.json({
        type: 'pending',
        email: pending.rows[0].email,
        presentation_title: pending.rows[0].presentation_title,
        owner_name: pending.rows[0].owner_name,
        permission: pending.rows[0].permission,
        message: 'Create an account to access this presentation'
      });
    }

    // Check collaborators
    const collab = await pool.query(
      `SELECT c.*, p.title as presentation_title, u.name as owner_name
       FROM collaborators c
       JOIN presentations p ON c.presentation_id = p.id
       JOIN users u ON p.user_id = u.id
       WHERE c.invite_token = $1`,
      [token]
    );

    if (collab.rows.length > 0) {
      return res.json({
        type: 'active',
        presentation_title: collab.rows[0].presentation_title,
        owner_name: collab.rows[0].owner_name,
        presentation_id: collab.rows[0].presentation_id,
        permission: collab.rows[0].permission,
      });
    }

    res.status(404).json({ error: 'Invalid or expired invite link' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
