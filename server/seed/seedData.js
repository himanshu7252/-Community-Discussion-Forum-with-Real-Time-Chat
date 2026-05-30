const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const Message = require('../models/Message');

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany(),
    Discussion.deleteMany(),
    Comment.deleteMany(),
    Message.deleteMany(),
  ]);

  const users = await User.create([
    { name: 'Aditi Sharma', email: 'aditi@example.com', password: 'password123' },
    { name: 'Rahul Verma', email: 'rahul@example.com', password: 'password123' },
    { name: 'Meera Patel', email: 'meera@example.com', password: 'password123' },
  ]);

  const discussions = await Discussion.insertMany([
    {
      title: 'How to prepare for MERN interviews?',
      description: 'Share your roadmap, DSA tips, portfolio ideas, and project experience.',
      category: 'Career',
      tags: ['mern', 'interview', 'career'],
      author: users[0]._id,
      participants: [users[0]._id, users[1]._id],
    },
    {
      title: 'Best practices for Socket.IO in production',
      description: 'Discuss scaling, rooms, authentication, and notification strategies.',
      category: 'Backend',
      tags: ['socket.io', 'realtime', 'backend'],
      author: users[1]._id,
      participants: [users[1]._id, users[2]._id],
    },
  ]);

  await Comment.insertMany([
    {
      discussion: discussions[0]._id,
      author: users[1]._id,
      content: 'I am practicing CRUD, JWT, and real-time apps before the interview.',
    },
    {
      discussion: discussions[1]._id,
      author: users[2]._id,
      content: 'Use separate rooms and keep the socket payload small for better scaling.',
    },
  ]);

  await Message.insertMany([
    {
      discussion: discussions[0]._id,
      sender: users[0]._id,
      content: 'Let us create a project that combines forum + chat + notifications.',
    },
    {
      discussion: discussions[0]._id,
      sender: users[1]._id,
      content: 'That will be strong proof of work on GitHub.',
    },
  ]);

  console.log('Seed data inserted successfully');
  process.exit(0);
};

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
