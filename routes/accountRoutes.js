const express = require('express');
const Account = require('../models/Account');
const auth = require('../middleware/auth');

const router = express.Router();

// Get Account Balance
router.get('/balance', auth, async (req, res) => {
  const account = await Account.findOne({ userId: req.user.id });

  if (!account) {
    return res.status(404).json({ message: "Account not found" });
  }

  res.json({
    userId: req.user.id,
    balance: account.balance
  });
});

module.exports = router;