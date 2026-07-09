const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Worker = require("../models/Worker");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";

// SIGNUP
router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (role === "worker") {
      // Check if worker already exists
      const existingWorker = await Worker.findOne({ email });
      if (existingWorker)
        return res
          .status(400)
          .json({ success: false, message: "Email already in use" });

      if (!phone) {
        return res
          .status(400)
          .json({ success: false, message: "Worker phone number is required" });
      }

      const normalizedPhone = String(phone).trim().replace(/\s+/g, "");
      if (!/^\+\d{10,15}$/.test(normalizedPhone)) {
        return res.status(400).json({
          success: false,
          message:
            "Phone must be in international format like +91XXXXXXXXXX (E.164).",
        });
      }

      const hashed = await bcrypt.hash(password, 10);

      const worker = await Worker.create({
        name,
        email,
        password: hashed,
        role: "worker",
        phone: normalizedPhone,
      });

      return res
        .status(201)
        .json({ success: true, data: { id: worker._id, role: worker.role } });
    } else {
      // role = user
      const existingUser = await User.findOne({ email });
      if (existingUser)
        return res
          .status(400)
          .json({ success: false, message: "Email already in use" });

      const hashed = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password: hashed,
        role: "user",
      });

      return res
        .status(201)
        .json({ success: true, data: { id: user._id, role: user.role } });
    }
  } catch (err) {
    next(err);
  }
});

// LOGIN
router.post("/login", async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    let account;
    if (role === "worker") {
      account = await Worker.findOne({ email });
    } else {
      account = await User.findOne({ email });
    }

    if (!account)
      return res.status(400).json({ success: false, message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, account.password);
    if (!ok)
      return res.status(400).json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign({ id: account._id.toString(), role: account.role }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      success: true,
      data: { token, role: account.role, name: account.name },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;