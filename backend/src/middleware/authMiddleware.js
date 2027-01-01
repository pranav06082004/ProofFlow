const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "Authentication token is required"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        status: "error",
        message: "Authentication token is required"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the authenticated user, including vendor association.
    const user = await User.findById(decoded.sub).select("+vendor");

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "Invalid authentication token"
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        status: "error",
        message: "Your account is inactive"
      });
    }

    // Attach complete authorization context.
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      vendor: user.vendor || null
    };

    next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        status: "error",
        message: "Invalid or expired authentication token"
      });
    }

    console.error("Authentication error:", error.message);

    return res.status(500).json({
      status: "error",
      message: "Authentication failed"
    });
  }
};

module.exports = authMiddleware;