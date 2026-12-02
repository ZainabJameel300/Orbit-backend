const router = require("express").Router();
const profileController = require('../controllers/profile.controller')
const verifyToken = require("../middleware/verifyToken");
const upload = require("../middleware/upload");


router.get("/test", (req, res) => {
	res.json({ message: "Profile route is working" });
});

router.get("/", profileController.getProfiles)

router.get("/:userId", profileController.getProfilesById)

router.put("/:userId", verifyToken, profileController.editPofile)

router.post("/:userId/profile-image", verifyToken, upload.single("profileImage"), profileController.uploadProfileImage)

router.post("/:userId/cover-image", verifyToken, upload.single("coverImage"), profileController.uploadCoverImage)

router.post("/:userId/follow", verifyToken, profileController.createFollow)

router.post("/:userId/unfollow", verifyToken, profileController.unFollow)

router.get("/:userId/following", profileController.getfollowing)

router.get("/:userId/followers", profileController.getfollowers)



module.exports = router;
