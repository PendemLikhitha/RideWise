import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = new User({ name, email, password });
    await user.save();
    res.json({ message: "User created" });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

  // router.post("/login", async (req, res) => {
  //   const { email, password } = req.body;
  //   const user = await User.findOne({ email });
  //   if (!user) return res.status(400).json({ error: "Invalid email" });
  //   const ok = await bcrypt.compare(password, user.password);
  //   if (!ok) return res.status(400).json({ error: "Invalid password" });
  //   const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "SECRET", { expiresIn: "1d" });
  //   res.json({ token, name: user.name });
  // });
// Dummy users (replace with MongoDB later)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    // compare password with hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // issue JWT
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // create new user (password hash done in pre-save hook)
    const newUser = new User({ name, email, password });
    await newUser.save();

    // issue JWT
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, name: newUser.name },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Signup failed" });
  }
});

export default router;