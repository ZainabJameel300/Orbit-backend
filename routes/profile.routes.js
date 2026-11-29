const router = require("express").Router();
const profileController = require('../controllers/profile.controller')
const verifyToken = require("../middleware/verifyToken");


router.get("/test", (req, res) => {
	res.json({ message: "Profile route is working" });
});

router.get("/", profileController.getProfiles)

router.get("/:userId", profileController.getProfilesById)

router.put("/:userId", verifyToken, profileController.editPofile)

router.post("/:userId/follow", verifyToken, profileController.createFollow)

router.post("/:userId/unfollow", verifyToken, profileController.unFollow)

router.get("/:userId/following", verifyToken, profileController.getfollowing)

router.get("/:userId/followers", verifyToken, profileController.getfollowers)



module.exports = router;
