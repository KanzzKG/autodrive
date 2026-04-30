const jwt = require("jsonwebtoken");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("JWT_SECRET is not set");
    err.status = 500;
    throw err;
  }
  return secret;
}

function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

function requireAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const [, token] = header.split(" ");
  if (!token) {
    const err = new Error("Unauthorized");
    err.status = 401;
    return next(err);
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.auth = decoded;
    return next();
  } catch {
    const err = new Error("Unauthorized");
    err.status = 401;
    return next(err);
  }
}

function requireAdmin(req, _res, next) {
  if (req.auth?.role !== "ADMIN") {
    const err = new Error("Forbidden");
    err.status = 403;
    return next(err);
  }
  return next();
}

module.exports = { signToken, requireAuth, requireAdmin };

