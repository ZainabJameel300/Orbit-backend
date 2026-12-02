const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const validateObjectId = require ('../middleware/validateObjectId')
const rateLimiter = require ('../middleware/rateLimiters')
const bookmarkController = require ('../controllers/bookmark.controller')


router.get("/", verifyToken, bookmarkController.getUserBookmarks);
router.get("/user/:userId", verifyToken, validateObjectId, bookmarkController.getUserBookmarksById);


router.post("/:postId", verifyToken, validateObjectId, bookmarkController.createBookmark);


router.delete("/:postId", verifyToken, validateObjectId, bookmarkController.deleteBookmark);



module.exports = router;