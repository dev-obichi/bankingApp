// middleware/auth.js
import jwt from "jsonwebtoken";
import User from "../models/customer.js";

export const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        status: "error",
        message: "Unauthorized"
      });
    }

    const token = header.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        status: "error",
        message: "User not found"
      });
    }

    if (user.isLocked) {
      return res.status(403).json({
        status: "error",
        message: "Account is locked"
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      status: "error",
      message: "Invalid token"
    });
  }
};