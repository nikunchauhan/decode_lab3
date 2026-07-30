const express = require('express');
const router  = express.Router();
const UserModel = require('../models/userModel');

// Input validation helper
function validateUserInput({ name, email }) {
  const errors = [];
  if (!name  || typeof name  !== 'string' || name.trim().length === 0)
    errors.push('name is required and must be a non-empty string');
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.push('email must be a valid email address');
  return errors;
}

// GET /users
router.get('/', (req, res) => {
  const users = UserModel.findAll();
  res.json({ data: users });
});

// GET /users/:id
router.get('/:id', (req, res) => {
  const user = UserModel.findById(Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ data: user });
});

// POST /users
router.post('/', (req, res) => {
  const { name, email } = req.body;
  const errors = validateUserInput({ name, email });
  if (errors.length) return res.status(400).json({ errors });

  try {
    const user = UserModel.create(name.trim(), email.trim().toLowerCase());
    res.status(201).json({ data: user });
  } catch (err) {
    // SQLite UNIQUE constraint
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    throw err;
  }
});

// PATCH /users/:id
router.patch('/:id', (req, res) => {
  const { name, email } = req.body;

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ errors: ['email must be a valid email address'] });
  }

  try {
    const updated = UserModel.update(Number(req.params.id), { name, email });
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json({ data: updated });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Email already in use' });
    }
    throw err;
  }
});

// DELETE /users/:id
router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const user = UserModel.findById(id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  UserModel.delete(id);
  res.status(204).send();
});

module.exports = router;
