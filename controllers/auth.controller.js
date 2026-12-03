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
    const payload = {
      username: user.username,
      _id: user._id,
      sessionVersion: user.sessionVersion ?? 0,
    };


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

  // Give the same response whether or not the email belongs to an account.
  res.status(202).json({
    message: "If an account exists, we'll email you a reset link.",
  });

  if (!email) return;

  try {
    const user = await User.findOne({ email }).select("email sessionVersion");
    if (!user) return;

    // Put the original token in the email link and store its SHA-256 hash in MongoDB.
    const token = randomBytes(32).toString("hex");
    const resetTokenHash = createHash("sha256").update(token).digest("hex");
    const resetUrl = new URL("/reset-password", process.env.CLIENT_URL);
    resetUrl.searchParams.set("token", token);

    const now = new Date();
    await User.updateOne(
      { _id: user._id },
      {
        $pull: { passwordResetTokens: { expiresAt: { $lte: now } } },
      },
    );

    const result = await User.updateOne(
      {
        _id: user._id,
        // Limit each account to five outstanding links without removing a valid link.
        "passwordResetTokens.4": { $exists: false },
        // A reset may have completed since this request read the user.
        $expr: { $eq: [{ $ifNull: ["$sessionVersion", 0] }, user.sessionVersion ?? 0] },
      },
      {
        $push: {
          passwordResetTokens: {
            tokenHash: resetTokenHash,
            expiresAt: new Date(now.getTime() + 15 * 60 * 1000),
          },
        },
      },
    );

    if (result.modifiedCount !== 1) return;

    try {
      await mailer.sendMail({
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: "Reset your Orbit password",
        text: `Use this link within 15 minutes to reset your password:\n${resetUrl}`,
      });
    } catch (err) {
      try {
        await User.updateOne(
          { _id: user._id },
          { $pull: { passwordResetTokens: { tokenHash: resetTokenHash } } },
        );
      } catch (cleanupError) {
        console.error("Could not remove failed reset link:", cleanupError.code || cleanupError.name);
      }
      throw err;
    }
  } catch (err) {
    console.error("Could not send reset email:", err.code || err.name);
  }
}

async function resetPassword(req, res) {
  const { token, password } = req.body ?? {};
  const invalidLink = { message: "This reset link is invalid or expired." };


  if (typeof token !== "string" || token.length !== 64) {
    return res.status(400).json(invalidLink);
  }


  const allowedCharacters = "0123456789abcdef";

  for (const character of token) {
    if (!allowedCharacters.includes(character)) {
      return res.status(400).json(invalidLink);
    }
  }

  if (typeof password !== "string" || password.length < 12) {
    return res.status(400).json({
      message: "Use at least 12 characters.",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Your password is too long. Use no more than 72 UTF-8 bytes.",
    });
  }

  try {

    const resetTokenHash = createHash("sha256").update(token).digest("hex");

    function validTokenFilter() {
      const unexpired = { $gt: new Date() };
      return {
        $or: [
          { passwordResetTokens: { $elemMatch: { tokenHash: resetTokenHash, expiresAt: unexpired } } },
          // Keep previously emailed links working until their original expiration.
          { resetTokenHash, resetTokenExpiresAt: unexpired },
        ],
      };
    }

    const user = await User.exists(validTokenFilter());

    if (!user) {
      return res.status(400).json(invalidLink);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Recheck the token in the update so two requests cannot use the same link.
    const result = await User.updateOne(
      {
        _id: user._id,
        ...validTokenFilter(),
      },
      {
        $set: { hashedPassword },
        $unset: { passwordResetTokens: "", resetTokenHash: "", resetTokenExpiresAt: "" },
        // Make previously issued JWTs fail the session version check.
        $inc: { sessionVersion: 1 },
      }
    );

    if (result.modifiedCount !== 1) {
      return res.status(400).json(invalidLink);
    }

    return res.status(200).json({
      message: "Password updated. You can now sign in.",
    });
  } catch (err) {
    console.error("Could not reset password:", err.code || err.name);
    return res.status(500).json({
      message: "Could not reset the password.",
    });
  }
}

module.exports = {
  resetPassword,
  forgotPassword,
  signUp,
  signIn,
  verifyUser,
};
