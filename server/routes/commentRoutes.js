const express = require('express');
const { listComments, createComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:discussionId/comments', protect, listComments);
router.post('/:discussionId/comments', protect, createComment);

module.exports = router;
