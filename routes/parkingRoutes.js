import express from "express";
import { db } from "../config/db.js";

import { verifyToken, isManager, isDriver } from "../middleware/authMiddleware.js";

const router = express.Router();

// Vehicle Entry (Manager only)
router.post("/entry", verifyToken, isManager, (req, res) => {
    const { plateNumber, vehicleType } = req.body;
    const sql = "INSERT INTO vehicle (plateNumber, vehicleType, userId) VALUES (?, ?, ?)";
    db.query(sql, [plateNumber, vehicleType, req.user.userId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        const recordSql = "INSERT INTO parking_records (entryTime, vehicleId, recordedBy) VALUES (NOW(), ?, ?)";
        db.query(recordSql, [result.insertId, req.user.userId], (err2) => {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ message: "Vehicle entry recorded" });
        });
    });
});

// Vehicle Exit (Manager only)
router.put("/exit/:id", verifyToken, isManager, (req, res) => {
    const recordId = req.params.id;
    const sql = "UPDATE parking_records SET exitTime = NOW(), totalHours = TIMESTAMPDIFF(HOUR, entryTime, NOW()), totalAmount = TIMESTAMPDIFF(HOUR, entryTime, NOW())*100 WHERE recordId = ?";
    db.query(sql, [recordId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Vehicle exit recorded" });
    });
});

// View Parked Vehicles (Manager only)
router.get("/parked-vehicles", verifyToken, isManager, (req, res) => {
    const sql = `SELECT p.recordId, v.plateNumber, v.vehicleType, p.entryTime
                 FROM parking_records p
                 JOIN vehicle v ON p.vehicleId = v.vehicleId
                 WHERE p.exitTime IS NULL`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// View My Records (Driver only)
router.get("/my-records", verifyToken, isDriver, (req, res) => {
    const sql = `SELECT p.recordId, v.plateNumber, v.vehicleType, p.entryTime, p.exitTime, p.totalHours, p.totalAmount
                 FROM parking_records p
                 JOIN vehicle v ON p.vehicleId = v.vehicleId
                 WHERE v.userId = ?`;
    db.query(sql, [req.user.userId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

export default router;
