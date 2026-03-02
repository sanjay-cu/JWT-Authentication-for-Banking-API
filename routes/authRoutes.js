const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Account = require('../models/Account');

const router = express.Router();   // ✅ MUST BE AT TOP

// Generate Tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

// REGISTER
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  const user = await User.create({ name, email, password });
  await Account.create({ userId: user._id });

  res.status(201).json({ message: "User Registered Successfully" });
});

// LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid Credentials" });
  }

  const tokens = generateTokens(user);

  user.refreshToken = tokens.refreshToken;
  await user.save();

  res.json(tokens);
});

// REFRESH
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken)
    return res.status(401).json({ message: "No Refresh Token" });

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== refreshToken)
      return res.status(403).json({ message: "Invalid Refresh Token" });

    const tokens = generateTokens(user);

    user.refreshToken = tokens.refreshToken;
    await user.save();

    res.json(tokens);

  } catch (err) {
    console.log("REFRESH ERROR:", err.message);
    return res.status(403).json({
      message: "Invalid or Expired Refresh Token"
    });
  }
});

module.exports = router;   // ✅ MUST BE AT BOTTOM