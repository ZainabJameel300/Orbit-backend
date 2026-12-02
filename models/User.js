const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    hashedPassword: {
      type: String,
      required: true,
    },
    resetTokenHash: {
      type: String,
      select: false
    },
    resetTokenExpiresAt: {
      type: Date,
      select: false
    },
    passwordResetTokens: {
      type: [
        new mongoose.Schema(
          { tokenHash: String, expiresAt: Date },
          { _id: false },
        ),
      ],
      select: false,
    },
    sessionVersion: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      default: "user",
    },
    interests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Interest",
      },
    ],
  },
  { timestamps: true },
);

userSchema.set("toJSON", {
  transform: (_document, returnedObject) => {
    delete returnedObject.hashedPassword;
  },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
