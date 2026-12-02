const bcrypt = require("bcrypt");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { randomBytes, createHash } = require("node:crypto");
const mailer = require("../config/mailer");

async function signUp(req, res) {
  try {
    const { username, password, fullName, email } = req.body;

    // Validation
    if (!username || !password || !fullName || !email) return res.status(400).json({ message: "All fields are required.", });
    if (password.length < 6) return res.status(400).json({ message: "Password must be more than 6 characters", });

    const user = await User.create({
      username,
      hashedPassword: await bcrypt.hash(password, 12),
      fullName,
      email,
    });

    const { _id, createdAt, updatedAt } = user;

    res
      .status(201)
      .json({ username: user.username, _id, createdAt, updatedAt });
  } catch (err) {
    console.log(err);
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message,
      });
    }
    if (err.code === 11000) {
      return res.status(409).json({
        message: "Username already exists",
      });
    }

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
}

async function signIn(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.hashedPassword,
    );
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // Construct the payload
    const payload = { username: user.username, _id: user._id };


    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });
    return res.status(200).json({
      accessToken,
      user: {
        _id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
}

async function verifyUser(req, res) {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      _id: user._id,
      username: user.username,
      role: user.role,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
}

async function forgotPassword(req, res) {
  const email = typeof req.body?.email === "string"
    ? req.body.email.trim().toLowerCase()
    : "";

  res.status(202).json({
    message: "If an account exists, we'll email you a reset link.",
  });

  if (!email) return;

  try {
    const user = await User.findOne({ email }).select("email");
    if (!user) return;

    const token = randomBytes(32).toString("hex");
    const resetTokenHash = createHash("sha256").update(token).digest("hex");
    const resetUrl = new URL("/reset-password", process.env.CLIENT_URL);
    resetUrl.searchParams.set("token", token);

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          resetTokenHash,
          resetTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      }
    );

    await mailer.sendMail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: "Reset your Orbit password",
      text: `Use this link within 15 minutes to reset your password:\n${resetUrl}`,
    });
  } catch (err) {
    console.error("Could not send reset email:", err.code || err.name);
  }
}

module.exports = {
  forgotPassword,
  signUp,
  signIn,
  verifyUser,
};
