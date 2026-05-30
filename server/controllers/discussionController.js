const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');
const Message = require('../models/Message');
const { emitToUser } = require('../sockets');

const buildNotification = ({ text, type, referenceId, referenceType }) => ({
  text,
  type,
  referenceId,
  referenceType,
  read: false,
  createdAt: new Date(),
});

const listDiscussions = async (req, res) => {
  const discussions = await Discussion.find()
    .populate('author', 'name avatar')
    .populate('participants', 'name avatar')
    .sort({ createdAt: -1 });

  const commentCounts = await Comment.aggregate([
    { $group: { _id: '$discussion', total: { $sum: 1 } } },
  ]);

  const messageCounts = await Message.aggregate([
    { $group: { _id: '$discussion', total: { $sum: 1 } } },
  ]);

  const countsByDiscussion = (items) =>
    items.reduce((accumulator, item) => {
      accumulator[item._id.toString()] = item.total;
      return accumulator;
    }, {});

  const commentMap = countsByDiscussion(commentCounts);
  const messageMap = countsByDiscussion(messageCounts);

  const result = discussions.map((discussion) => ({
    ...discussion.toObject(),
    commentCount: commentMap[discussion._id.toString()] || 0,
    messageCount: messageMap[discussion._id.toString()] || 0,
  }));

  res.json({ discussions: result });
};

const getDiscussionById = async (req, res) => {
  const { id } = req.params;

  // validate ObjectId to avoid cast errors for demo or invalid ids
  const mongoose = require('mongoose');
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: 'Discussion not found' });
  }

  const discussion = await Discussion.findById(id)
    .populate('author', 'name avatar email')
    .populate('participants', 'name avatar email');

  if (!discussion) {
    return res.status(404).json({ message: 'Discussion not found' });
  }

  res.json({ discussion });
};

const createDiscussion = async (req, res) => {
  const { title, description, category, tags } = req.body;

  if (!title || !description) {
    return res.status(400).json({ message: 'Title and description are required' });
  }

  const discussion = await Discussion.create({
    title,
    description,
    category,
    tags: Array.isArray(tags) ? tags : String(tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    author: req.user._id,
    participants: [req.user._id],
  });

  const otherUsers = await User.find({ _id: { $ne: req.user._id } }).select('_id name');
  const notification = buildNotification({
    text: `${req.user.name} created a new discussion: ${title}`,
    type: 'discussion_created',
    referenceId: discussion._id,
    referenceType: 'Discussion',
  });

  if (otherUsers.length > 0) {
    await User.updateMany(
      { _id: { $in: otherUsers.map((user) => user._id) } },
      { $push: { notifications: notification } }
    );

    otherUsers.forEach((user) => {
      emitToUser(String(user._id), 'notification:new', notification);
    });
  }

  const populatedDiscussion = await Discussion.findById(discussion._id).populate('author', 'name avatar');
  res.status(201).json({ discussion: populatedDiscussion });
};

const updateDiscussion = async (req, res) => {
  const discussion = await Discussion.findById(req.params.id);

  if (!discussion) {
    return res.status(404).json({ message: 'Discussion not found' });
  }

  if (discussion.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the author can edit this discussion' });
  }

  discussion.title = req.body.title ?? discussion.title;
  discussion.description = req.body.description ?? discussion.description;
  discussion.category = req.body.category ?? discussion.category;
  discussion.tags = Array.isArray(req.body.tags)
    ? req.body.tags
    : String(req.body.tags || '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);

  const updatedDiscussion = await discussion.save();
  res.json({ discussion: updatedDiscussion });
};

const deleteDiscussion = async (req, res) => {
  const discussion = await Discussion.findById(req.params.id);

  if (!discussion) {
    return res.status(404).json({ message: 'Discussion not found' });
  }

  if (discussion.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Only the author can delete this discussion' });
  }

  await Comment.deleteMany({ discussion: discussion._id });
  await Message.deleteMany({ discussion: discussion._id });
  await Discussion.findByIdAndDelete(discussion._id);

  res.json({ message: 'Discussion deleted successfully' });
};

const joinDiscussion = async (req, res) => {
  const discussion = await Discussion.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { participants: req.user._id } },
    { new: true }
  ).populate('author', 'name avatar email');

  if (!discussion) {
    return res.status(404).json({ message: 'Discussion not found' });
  }

  res.json({ discussion });
};

module.exports = {
  listDiscussions,
  getDiscussionById,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  joinDiscussion,
};
