const { Router } = require("express");
const User = require("../models/user");
const { createTokenForUser } = require("../services/authetication");

const router = Router();

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function sanitizeUser(user) {
  return {
    _id: user._id,
    FirstName: user.FirstName,
    Email: user.Email,
    Role: user.Role,
    ProfileImg: user.ProfileImg,
  };
}

router.get("/me", (req, res) => {
  return res.json({ user: req.user || null });
});

router.post("/signin", async (req, res) => {
  const { Email, Password } = req.body || {};

  if (!Email || !Password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    const normalizedEmail = Email.trim().toLowerCase();
    const user = await User.findOne({ Email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = await User.matchPasswordAndGenerateToken(normalizedEmail, Password);
    res.cookie("token", token, COOKIE_OPTIONS);
    return res.json({ user: sanitizeUser(user) });
  } catch (error) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
});

router.post("/signup", async (req, res) => {
  const { FirstName, Email, Password } = req.body || {};

  if (!FirstName?.trim() || !Email?.trim() || !Password) {
    return res.status(400).json({ error: "Full name, email, and password are required." });
  }

  if (Password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long." });
  }

  try {
    const normalizedEmail = Email.trim().toLowerCase();
    const existing = await User.findOne({ Email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const user = await User.create({
      FirstName: FirstName.trim(),
      Email: normalizedEmail,
      Password,
    });

    const token = createTokenForUser(user);
    res.cookie("token", token, COOKIE_OPTIONS);
    return res.status(201).json({ user: sanitizeUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return res.status(500).json({ error: "Could not create account. Please try again." });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", { httpOnly: true, sameSite: "lax" });
  return res.json({ message: "Logged out successfully." });
});

module.exports = router;
