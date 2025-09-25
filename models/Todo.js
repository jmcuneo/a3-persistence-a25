import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema({
  userId: String,      // associate todo with logged-in user
  text: String,
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Todo = mongoose.model('Todo', todoSchema);
export default Todo;
