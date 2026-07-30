const express = require('express');
const router  = express.Router();
const PostModel = require('../models/postModel');
const UserModel = require('../models/userModel');

function validatePostInput({ user_id, title, body }) {
  const errors = [];
  if (!user_id || isNaN(Number(user_id)))
    errors.push('user_id is required and must be a number');
  if (!title || typeof title !== 'string' || title.trim().length === 0)
    errors.push('title is required');
  if (!body  || typeof body  !== 'string' || body.trim().length  === 0)
    errors.push('body is required');
  return errors;
}

// GET /posts
router.get('/', (req, res) => {
  const posts = PostModel.findAll();
  res.json({ data: posts });
});

// GET /posts/:id
router.get('/:id', (req, res) => {
  const post = PostModel.findById(Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json({ data: post });
});

// POST /posts
router.post('/', (req, res) => {
  const { user_id, title, body } = req.body;
  const errors = validatePostInput({ user_id, title, body });
  if (errors.length) return res.status(400).json({ errors });

  const userId = Number(user_id);
  const user = UserModel.findById(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const post = PostModel.create(userId, title.trim(), body.trim());
  res.status(201).json({ data: post });
});

// PATCH /posts/:id
router.patch('/:id', (req, res) => {
  const { title, body } = req.body;

  if (!title && !body) {
    return res.status(400).json({ errors: ['Provide at least title or body to update'] });
  }

  const updated = PostModel.update(Number(req.params.id), { title, body });
  if (!updated) return res.status(404).json({ error: 'Post not found' });
  res.json({ data: updated });
});

// DELETE /posts/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const post = PostModel.findById(id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  PostModel.delete(id);
  res.status(204).send();
});

module.exports = router;
