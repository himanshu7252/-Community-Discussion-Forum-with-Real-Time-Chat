const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    discussion: { type: mongoose.Schema.Types.ObjectId, ref: 'Discussion', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const Comment = mongoose.model('Comment', commentSchema);

module.exports = Comment;
