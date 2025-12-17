import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  const { fullname, phone, role, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (fullname, phone, role, password) VALUES (?,?,?,?)",
    [fullname, phone, role, hashed],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "User registered successfully" });
    }
  );
};

export const login = (req, res) => {
  const { phone, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE phone=?",
    [phone],
    async (err, data) => {
      if (data.length === 0) return res.status(404).json("User not found");

      const valid = await bcrypt.compare(password, data[0].password);
      if (!valid) return res.status(401).json("Wrong credentials");

      const token = jwt.sign(
        { id: data[0].userId, role: data[0].role },
        "SECRETKEY"
      );

      res.json({ token });
    }
  );
};
