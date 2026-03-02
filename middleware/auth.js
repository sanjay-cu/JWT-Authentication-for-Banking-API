const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
  const header = req.header('Authorization');
  if (!header) return res.status(401).json({ message: "Access Denied" });

  const token = header.split(' ')[1];

  try {
    const verified = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = verified;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or Expired Token" });
  }
};

module.exports = auth;