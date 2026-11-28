const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const isAdmin = require('../middleware/admin.middleware')
const validateObjectId = require ('../middleware/validateObjectId')
const rateLimiter = require ('../middleware/rateLimiters')
const postController = require ('../controllers/post.controller')

router.post("/",verifyToken,postController.createPost)
router.get("/",postController.getAllPosts)
router.get("/my-posts",verifyToken,postController.getMyPosts)
router.get('/:postId',verifyToken,postController.getPostById)

router.post('/intrests/create',verifyToken, isAdmin, postController.createIntrest)
router.get('/intrests',verifyToken,postController.getAllIntrests)

module.exports = router;
