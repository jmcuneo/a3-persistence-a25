import express from 'express';
import Todo from '../models/Todo.js';

const router = express.Router();

// Get all todos for logged-in user
router.get('/', async (req, res) => {
  const todos = await Todo.find({ userId: String(req.user.id) }).sort({ createdAt: -1 });
  res.json(todos);
});

// Add new todo
router.post('/', async (req, res) => {
  const { text } = req.body;
  const todo = await Todo.create({ text, userId: String(req.user.id) });
  console.log("User object in POST /todos:", req.user);
  console.log('Created todo:', todo);
  res.json(todo);
});

// Delete a todo
router.delete('/:id', async (req, res) => {
  await Todo.deleteOne({ _id: req.params.id, userId: String(req.user.id) });
  res.json({ success: true });
});

//Update todo
router.put('/:id', async (req, res) => {
  try {
    const { text, completed } = req.body;
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, userId: String(req.user.id) },
      { $set: { ...(text !== undefined && { text }), ...(completed !== undefined && { completed }) } },
      { new: true }
    );

    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

export default router;
