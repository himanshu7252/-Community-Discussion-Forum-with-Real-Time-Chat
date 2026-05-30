const Message = require('../models/Message');

const listMessages = async (req, res) => {
  const mongoose = require('mongoose');
  if (!mongoose.Types.ObjectId.isValid(req.params.discussionId)) {
    return res.json({ messages: [] });
  }

  const messages = await Message.find({ discussion: req.params.discussionId })
    .populate('sender', 'name avatar')
    .sort({ createdAt: 1 });

  res.json({ messages });
};

module.exports = { listMessages };
