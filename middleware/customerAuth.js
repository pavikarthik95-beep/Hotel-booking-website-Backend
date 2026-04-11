const jwt = require("jsonwebtoken");

const customerAuthMiddleware = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach full decoded payload for downstream use
    req.user = decoded; // contains id, email, role

    // Enforce role check
    if (decoded.role !== "customer") {
      return res.status(403).json({ message: "Forbidden: Customer only" });
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = { customerAuthMiddleware };