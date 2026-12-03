const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const requireAdmin = require("../middleware/admin.middleware");
const User = require("../models/User");
const Post = require("../models/Post");
const Interest = require("../models/Interest");

// Authenticate the caller before checking their role on every admin route.
router.use(verifyToken, requireAdmin);

router.get("/example", (req, res) => {
  res.json({ message: "Welcome, admin." });
});

router.get("/dashboard", async (_req, res) => {
  // Fetch the chart totals and the five most recent posts in parallel.
  const [users, posts, interests, recentPosts] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Interest.countDocuments(),
    Post.find()
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .select("content author createdAt")
      // Look up the author by ID so the dashboard can display their username.
      .populate("author", "username")
      .lean(),
  ]);

  res.set("Cache-Control", "no-store");
  res.json({ totals: { users, posts, interests }, recentPosts });
});

module.exports = router;
