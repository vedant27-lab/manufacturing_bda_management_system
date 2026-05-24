import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  createdAt: user.createdAt,
});

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ users: users.map(sanitizeUser) });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const nextEmail = req.body.email?.toLowerCase();

  if (nextEmail && nextEmail !== user.email) {
    const existingUser = await User.findOne({ email: nextEmail });
    if (existingUser) {
      res.status(409);
      throw new Error("A user with this email already exists");
    }
  }

  user.name = req.body.name || user.name;
  user.email = nextEmail || user.email;
  user.avatar = req.body.avatar ?? user.avatar;

  if (req.body.password) {
    user.password = req.body.password;
  }

  await user.save();

  res.json({ user: sanitizeUser(user) });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("+password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const nextEmail = req.body.email?.toLowerCase();

  if (nextEmail && nextEmail !== user.email) {
    const existingUser = await User.findOne({ email: nextEmail });
    if (existingUser) {
      res.status(409);
      throw new Error("A user with this email already exists");
    }
  }

  user.name = req.body.name || user.name;
  user.email = nextEmail || user.email;
  user.avatar = req.body.avatar ?? user.avatar;
  user.role = req.body.role === "admin" ? "admin" : req.body.role === "bda" ? "bda" : user.role;

  if (req.body.password) {
    user.password = req.body.password;
  }

  await user.save();

  res.json({ user: sanitizeUser(user) });
});

