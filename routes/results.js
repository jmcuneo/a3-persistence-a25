import express from 'express';
import Todo from '../models/Todo.js';

const router = express.Router();

// Serve results page
router.get('/', (req, res) => {
  if (!req.user) return res.redirect('/auth/github'); // enforce login
  res.sendFile('results.html', { root: './views' });
});

// Get all user data (except passwords)
router.get('/data', async (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

  try {
    const todos = await Todo.find({ userId: String(req.user.id) }).sort({ createdAt: -1 });

    // Only send safe user info
    const userData = {
      id: req.user.id,
      username: req.user.username,
      profileUrl: req.user.profileUrl,
      avatar: req.user.photos?.[0]?.value || null,
    };

    res.json({ user: userData, todos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

export default router;
