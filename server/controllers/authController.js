const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const createUserPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  notifications: user.notifications,
  createdAt: user.createdAt,
});

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    user: createUserPayload(user),
    token: generateToken(user._id),
  });
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({
    user: createUserPayload(user),
    token: generateToken(user._id),
  });
};

const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json({ user });
};

module.exports = { registerUser, loginUser, getMe };
