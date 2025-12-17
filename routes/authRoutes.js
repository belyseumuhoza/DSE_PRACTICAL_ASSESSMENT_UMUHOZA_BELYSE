import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../config/db.js";


const router = express.Router();

// REGISTER
router.post("/register", (req, res) => {
    const { fullname, phone, password, role } = req.body;

    if (!["ParkingManager", "Driver"].includes(role)) {
        return res.status(400).json({ error: "Invalid role. Must be ParkingManager or Driver" });
    }

    const hashedPassword = bcrypt.hashSync(password, 8);

    const sql = "INSERT INTO users (fullname, phone, password, role) VALUES (?, ?, ?, ?)";
    db.query(sql, [fullname, phone, hashedPassword, role], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "User registered successfully" });
    });
});

// LOGIN (by fullname)
router.post("/login", async (req, res) => {
  try {
    const { fullname, password } = req.body;

    if (!fullname || !password) {
      return res.status(400).json({ error: "Fullname and password are required" });
    }

    // Query by fullname only
    const [rows] = await db.promise().query(
      "SELECT * FROM users WHERE fullname = ?",
      [fullname]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = rows[0];

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.userId, role: user.role },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        userId: user.userId,
        fullname: user.fullname,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
export default router;
