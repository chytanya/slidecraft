const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const { pool } = require('../db/connection');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { generatePresentation, modifySlide, analyzeTheme } = require('../services/claude');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

// Helper: check presentation access
async function checkAccess(presentationId, userId, requiredPermission = 'view') {
  const presentation = await pool.query(
    'SELECT * FROM presentations WHERE id = $1',
    [presentationId]
  );

  if (presentation.rows.length === 0) return { access: false, reason: 'not_found' };
  const pres = presentation.rows[0];

  if (pres.user_id === userId) return { access: true, presentation: pres, permission: 'owner' };
  if (pres.is_public && requiredPermission === 'view') return { access: true, presentation: pres, permission: 'view' };

  const collab = await pool.query(
    'SELECT * FROM collaborators WHERE presentation_id = $1 AND user_id = $2 AND accepted = true',
    [presentationId, userId]
  );

  if (collab.rows.length === 0) return { access: false, reason: 'forbidden' };

  const permissionLevels = { view: 0, comment: 1, edit: 2 };
  const userLevel = permissionLevels[collab.rows[0].permission] ?? 0;
  const requiredLevel = permissionLevels[requiredPermission] ?? 0;

  if (userLevel >= requiredLevel) {
    return { access: true, presentation: pres, permission: collab.rows[0].permission };
  }

  return { access: false, reason: 'insufficient_permission' };
}

// GET /presentations - list user's presentations
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const [ownResult, collabResult] = await Promise.all([
      pool.query(
        `SELECT p.*, json_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url) as owner,
          (SELECT COUNT(*) FROM comments WHERE presentation_id = p.id) as comment_count,
          (SELECT COUNT(*) FROM collaborators WHERE presentation_id = p.id AND accepted = true) as collaborator_count
         FROM presentations p JOIN users u ON p.user_id = u.id
         WHERE p.user_id = $1 ORDER BY p.updated_at DESC LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      ),
      pool.query(
        `SELECT p.*, json_build_object('id', u.id, 'name', u.name, 'avatar_url', u.avatar_url) as owner,
          c.permission as my_permission,
          (SELECT COUNT(*) FROM comments WHERE presentation_id = p.id) as comment_count
         FROM presentations p
         JOIN collaborators c ON c.presentation_id = p.id
         JOIN users u ON p.user_id = u.id
         WHERE c.user_id = $1 AND c.accepted = true ORDER BY p.updated_at DESC`,
        [req.user.id]
      )
    ]);

    res.json({
      owned: ownResult.rows,
      shared: collabResult.rows,
      total: ownResult.rows.length + collabResult.rows.length
    });
  } catch (err) {
    next(err);
  }
});

// POST /presentations/generate - generate new presentation with Claude
router.post('/generate', authenticateToken, async (req, res, next) => {
  try {
    const { topic, description, slideCount = 8, theme, audienceLevel, toneStyle } = req.body;

    if (!topic) return res.status(400).json({ error: 'Topic is required' });

    const generated = await generatePresentation({
      topic,
      description,
      slideCount: Math.min(Math.max(slideCount, 3), 20),
      theme: theme || {},
      audienceLevel: audienceLevel || 'general',
      toneStyle: toneStyle || 'professional',
    });

    const result = await pool.query(
      `INSERT INTO presentations (user_id, title, description, theme, slides)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        req.user.id,
        generated.title || topic,
        generated.description || description || '',
        JSON.stringify(theme || {}),
        JSON.stringify(generated.slides || []),
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /presentations - create blank presentation
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const { title, description, theme } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });

    const result = await pool.query(
      'INSERT INTO presentations (user_id, title, description, theme) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, title, description || '', JSON.stringify(theme || {})]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /presentations/:id - get single presentation
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    const { access, reason, presentation, permission } = await checkAccess(id, userId);
    if (!access) {
      if (reason === 'not_found') return res.status(404).json({ error: 'Presentation not found' });
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get collaborators
    const collabs = await pool.query(
      `SELECT c.*, u.name, u.email, u.avatar_url
       FROM collaborators c LEFT JOIN users u ON c.user_id = u.id
       WHERE c.presentation_id = $1`,
      [id]
    );

    res.json({ ...presentation, collaborators: collabs.rows, my_permission: permission });
  } catch (err) {
    next(err);
  }
});

// PUT /presentations/:id - update presentation
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, theme, slides, is_public } = req.body;

    const { access, reason } = await checkAccess(id, req.user.id, 'edit');
    if (!access) {
      if (reason === 'not_found') return res.status(404).json({ error: 'Presentation not found' });
      return res.status(403).json({ error: 'Access denied' });
    }

    const result = await pool.query(
      `UPDATE presentations SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        theme = COALESCE($3::jsonb, theme),
        slides = COALESCE($4::jsonb, slides),
        is_public = COALESCE($5, is_public),
        updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [
        title,
        description,
        theme ? JSON.stringify(theme) : null,
        slides ? JSON.stringify(slides) : null,
        is_public,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /presentations/:id/slide/:slideIndex - modify single slide with AI
router.patch('/:id/slide/:slideIndex', authenticateToken, async (req, res, next) => {
  try {
    const { id, slideIndex } = req.params;
    const { instruction, content } = req.body;

    const { access, reason, presentation } = await checkAccess(id, req.user.id, 'edit');
    if (!access) {
      if (reason === 'not_found') return res.status(404).json({ error: 'Presentation not found' });
      return res.status(403).json({ error: 'Access denied' });
    }

    const slides = presentation.slides || [];
    const idx = parseInt(slideIndex);

    if (idx < 0 || idx >= slides.length) {
      return res.status(400).json({ error: 'Invalid slide index' });
    }

    let updatedContent;
    if (instruction) {
      updatedContent = await modifySlide({
        slideContent: slides[idx].content,
        instruction,
        theme: presentation.theme,
      });
      slides[idx].content = updatedContent;
    } else if (content) {
      slides[idx].content = content;
    }

    const result = await pool.query(
      'UPDATE presentations SET slides = $1::jsonb, updated_at = NOW() WHERE id = $2 RETURNING *',
      [JSON.stringify(slides), id]
    );

    res.json({ slide: slides[idx], presentation: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /presentations/:id
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM presentations WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Presentation not found or not authorized' });
    }

    res.json({ message: 'Presentation deleted' });
  } catch (err) {
    next(err);
  }
});

// POST /presentations/analyze-theme - analyze theme from image
router.post('/analyze-theme', authenticateToken, upload.single('image'), async (req, res, next) => {
  try {
    let imageBase64 = null;
    const { description, url } = req.body;

    if (req.file) {
      const processed = await sharp(req.file.buffer)
        .resize(800, 600, { fit: 'inside' })
        .jpeg({ quality: 85 })
        .toBuffer();
      imageBase64 = processed.toString('base64');
    }

    const theme = await analyzeTheme({ description: description || url || 'modern professional', imageBase64 });
    res.json({ theme });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
