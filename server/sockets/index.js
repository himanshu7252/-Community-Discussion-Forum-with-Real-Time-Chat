const { Server } = require('socket.io');
const Message = require('../models/Message');

let ioInstance = null;
const roomMembers = new Map();

const isAllowedOrigin = (origin) => {
  if (!origin) {
    return true;
  }

  if (origin === process.env.CLIENT_URL) {
    return true;
  }

  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
};

const emitRoomUsers = (discussionId) => {
  if (!ioInstance) {
    return;
  }

  const members = roomMembers.get(String(discussionId)) || new Map();
  const users = Array.from(members.values());

  ioInstance.to(String(discussionId)).emit('discussion:online_users', {
    discussionId: String(discussionId),
    count: users.length,
    users,
  });
};

const emitToUser = (userId, eventName, payload) => {
  if (!ioInstance) {
    return;
  }

  ioInstance.to(String(userId)).emit(eventName, payload);
};

const initializeSockets = (server) => {
  const io = new Server(server, {
    cors: {
      origin(origin, callback) {
        if (isAllowedOrigin(origin)) {
          return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  ioInstance = io;

  io.on('connection', (socket) => {
    socket.data.joinedRooms = new Set();

    socket.on('register_user', ({ userId }) => {
      if (userId) {
        socket.join(String(userId));
      }
    });

    socket.on('join_discussion', ({ discussionId, userId, userName }) => {
      if (!discussionId) {
        return;
      }

      socket.join(String(discussionId));
      socket.data.joinedRooms.add(String(discussionId));

      const members = roomMembers.get(String(discussionId)) || new Map();
      members.set(socket.id, { userId, userName });
      roomMembers.set(String(discussionId), members);

      socket.to(String(discussionId)).emit('discussion:system_message', {
        discussionId: String(discussionId),
        text: `${userName || 'Someone'} joined the discussion`,
      });

      emitRoomUsers(discussionId);
    });

    socket.on('typing', ({ discussionId, userName, typing }) => {
      socket.to(String(discussionId)).emit('typing', {
        discussionId: String(discussionId),
        userName,
        typing: Boolean(typing),
      });
    });

    socket.on('send_message', async ({ discussionId, senderId, senderName, content }) => {
      if (!discussionId || !content || !content.trim()) {
        return;
      }

      const message = await Message.create({
        discussion: discussionId,
        sender: senderId,
        content: content.trim(),
      });

      const populatedMessage = await Message.findById(message._id).populate('sender', 'name avatar');

      io.to(String(discussionId)).emit('message:received', populatedMessage);
      socket.to(String(discussionId)).emit('message:sent_ack', {
        discussionId: String(discussionId),
        senderName,
      });
    });

    socket.on('disconnect', () => {
      socket.data.joinedRooms.forEach((discussionId) => {
        const members = roomMembers.get(String(discussionId));
        if (!members) {
          return;
        }

        members.delete(socket.id);
        if (members.size === 0) {
          roomMembers.delete(String(discussionId));
        } else {
          roomMembers.set(String(discussionId), members);
        }

        emitRoomUsers(discussionId);
      });
    });
  });
};

module.exports = { initializeSockets, emitToUser };
