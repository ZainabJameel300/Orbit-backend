const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const validateObjectId = require("../middleware/validateObjectId");
const rateLimiter = require("../middleware/rateLimiters");
const likeController = require("../controllers/likes.controller");


router.get("/user/:userId", verifyToken, validateObjectId, likeController.getUserLikes);
router.get("/:postId", validateObjectId, likeController.getPostLikes);


router.post("/:postId", verifyToken, validateObjectId, likeController.createLike);


router.delete("/:postId", verifyToken, validateObjectId, likeController.deleteLike);


module.exports = router;
