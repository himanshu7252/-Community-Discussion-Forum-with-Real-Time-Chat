const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const { emitToUser } = require('../sockets');

const buildNotification = ({ text, type, referenceId, referenceType }) => ({
  text,
  type,
  referenceId,
  referenceType,
  read: false,
  createdAt: new Date(),
});

const listComments = async (req, res) => {
  const mongoose = require('mongoose');
  if (!mongoose.Types.ObjectId.isValid(req.params.discussionId)) {
    return res.json({ comments: [] });
  }

  const comments = await Comment.find({ discussion: req.params.discussionId })
    .populate('author', 'name avatar')
    .sort({ createdAt: 1 });

  res.json({ comments });
};

const createComment = async (req, res) => {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ message: 'Comment content is required' });
  }

  const discussion = await Discussion.findById(req.params.discussionId);
  if (!discussion) {
    return res.status(404).json({ message: 'Discussion not found' });
  }

  const comment = await Comment.create({
    discussion: discussion._id,
    author: req.user._id,
    content,
  });

  await Discussion.findByIdAndUpdate(discussion._id, {
    $addToSet: { participants: req.user._id },
  });

  const populatedComment = await Comment.findById(comment._id).populate('author', 'name avatar');

  const recipients = new Set([
    String(discussion.author),
    ...discussion.participants.map((participant) => String(participant)),
  ]);
  recipients.delete(String(req.user._id));

  const notification = buildNotification({
    text: `${req.user.name} commented on ${discussion.title}`,
    type: 'comment_created',
    referenceId: discussion._id,
    referenceType: 'Discussion',
  });

  const recipientIds = Array.from(recipients);
  if (recipientIds.length > 0) {
    await User.updateMany(
      { _id: { $in: recipientIds } },
      { $push: { notifications: notification } }
    );

    recipientIds.forEach((userId) => {
      emitToUser(userId, 'notification:new', notification);
    });
  }

  res.status(201).json({ comment: populatedComment });
};

module.exports = { listComments, createComment };
