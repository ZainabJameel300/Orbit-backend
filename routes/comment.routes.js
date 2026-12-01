const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const validateObjectId = require('../middleware/validateObjectId');
const rateLimiter = require('../middleware/rateLimiters');
const commentController = require('../controllers/comment.controller');


router.get('/my-comments', verifyToken, commentController.getMyComments);

router.post('/:postId', verifyToken, commentController.createComment);

router.get('/:postId', verifyToken, commentController.getPostComments);

router.delete('/:commentId', verifyToken, commentController.deleteComment);

module.exports = router;