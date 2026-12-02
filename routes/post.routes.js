const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const isAdmin = require('../middleware/admin.middleware')
const validateObjectId = require ('../middleware/validateObjectId')
const rateLimiter = require ('../middleware/rateLimiters')
const postController = require ('../controllers/post.controller')
const upload = require('../middleware/upload')

//Post Routes
router.post("/",verifyToken,upload.single("image"),postController.createPost)
router.get("/",postController.getAllPosts)
router.get('/for-you',verifyToken,postController.getForYouPosts)
router.get('/following',verifyToken,postController.getFollowingsPosts)
router.get("/my-posts",verifyToken,postController.getMyPosts)
router.get("/user/:userId",verifyToken,validateObjectId,postController.getPostsByUserId)

//Intersets routes
router.post('/intrests/create',verifyToken, isAdmin, postController.createIntrest)
router.get('/intrests',verifyToken,postController.getAllIntrests)

router.get('/:postId',verifyToken,validateObjectId,postController.getPostById)
router.put('/:postId',verifyToken,upload.single("image"),validateObjectId,postController.editPost)
router.delete('/:postId',verifyToken,validateObjectId,postController.deletePost)


module.exports = router;