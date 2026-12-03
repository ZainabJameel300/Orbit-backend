const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");
const authController = require('../controllers/auth.controller')
const { rateLimit } = require("express-rate-limit");

router.post("/sign-up", authController.signUp );

router.post("/sign-in",  authController.signIn);

router.get("/me", verifyToken, authController.verifyUser);

// Each password reset endpoint allows five requests per IP every 15 minutes.
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
});

router.post("/forgot-password", forgotPasswordLimiter, authController.forgotPassword);


const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
});

router.post(
  "/reset-password",
  resetPasswordLimiter,
  authController.resetPassword
);

module.exports = router;
