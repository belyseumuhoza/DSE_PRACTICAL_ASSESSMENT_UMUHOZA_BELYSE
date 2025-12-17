import express from "express";
import { db } from "../config/db.js";

import { verifyToken, isManager } from "../middleware/authMiddleware.js";

const router = express.Router();



// Daily Report (Manager only)
router.get("/daily", verifyToken, isManager, (req, res) => {
    const { date } = req.query;
    const sql = `SELECT v.plateNumber, v.vehicleType, p.entryTime, p.exitTime, p.totalHours, p.totalAmount
                 FROM parking_records p
                 JOIN vehicle v ON p.vehicleId = v.vehicleId
                 WHERE DATE(p.entryTime) = ?`;
    db.query(sql, [date], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

export default router;
