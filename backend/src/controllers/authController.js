import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

const getOptionalAdminFromToken = async (authHeader) => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "development-secret"
    );
    const user = await User.findById(decoded.userId).select("-password");

    if (!user || user.role !== "admin") {
      return null;
    }

    return user;
  } catch (error) {
    return null;
  }
};

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid credentials");
  }

  res.json({
    token: generateToken(user._id),
    user: sanitizeUser(user),
  });
});

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, avatar } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required");
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    res.status(409);
    throw new Error("A user with this email already exists");
  }

  const userCount = await User.countDocuments();
  let effectiveRole = role === "admin" ? "admin" : "bda";

  if (userCount === 0) {
    effectiveRole = "admin";
  } else {
    const adminUser = await getOptionalAdminFromToken(req.headers.authorization);
    if (!adminUser) {
      res.status(403);
      throw new Error("Only admins can create additional users");
    }
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role: effectiveRole,
    avatar: avatar || "",
  });

  res.status(201).json({
    user: sanitizeUser(user),
    token: userCount === 0 ? generateToken(user._id) : undefined,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});
