const demoDiscussions = [
  {
    _id: 'demo-mern',
    title: 'How to prepare for MERN interviews?',
    description: 'Share your roadmap, DSA tips, portfolio ideas, and project experience.',
    category: 'Career',
    tags: ['mern', 'interview', 'career'],
    author: { name: 'Aditi Sharma', avatar: '' },
    participants: ['demo-user-1', 'demo-user-2'],
    commentCount: 1,
    messageCount: 2,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'demo-socket',
    title: 'Best practices for Socket.IO in production',
    description: 'Discuss scaling, rooms, authentication, and notification strategies.',
    category: 'Backend',
    tags: ['socket.io', 'realtime', 'backend'],
    author: { name: 'Rahul Verma', avatar: '' },
    participants: ['demo-user-2', 'demo-user-3'],
    commentCount: 1,
    messageCount: 0,
    createdAt: new Date().toISOString(),
  },
];

export default demoDiscussions;
