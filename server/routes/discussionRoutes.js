const express = require('express');
const {
  listDiscussions,
  getDiscussionById,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  joinDiscussion,
} = require('../controllers/discussionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, listDiscussions);
router.post('/', protect, createDiscussion);
router.get('/:id', protect, getDiscussionById);
router.put('/:id', protect, updateDiscussion);
router.delete('/:id', protect, deleteDiscussion);
router.post('/:id/join', protect, joinDiscussion);

module.exports = router;
