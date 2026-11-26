const router = require("express").Router();
const profileController = require('../controllers/profile.controller')


router.get("/test", (req, res) => {
	res.json({ message: "Profile route is working"});
});

router.get("/", profileController.getProfiles)

module.exports = router;
