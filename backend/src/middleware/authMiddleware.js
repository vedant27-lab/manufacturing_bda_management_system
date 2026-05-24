import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    next(new Error("Not authorized"));
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "development-secret"
    );
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      res.status(401);
      next(new Error("User no longer exists"));
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(new Error("Token is invalid"));
  }
};

export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      next(new Error("You do not have permission to perform this action"));
      return;
    }

    next();
  };

