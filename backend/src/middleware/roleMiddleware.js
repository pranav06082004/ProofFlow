
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether user is authenticated
    if (!req.user) {
      return res.status(401).json({
        status: "error",
        message: "Authentication required"
      });
    }

    // Check whether user's role is permitted
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        status: "error",
        message: "You do not have permission to access this resource"
      });
    }

    next();
  };
};

module.exports = authorizeRoles;
