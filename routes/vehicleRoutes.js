import express from "express";
import { db } from "../config/db.js";


const router = express.Router();

// =====================
// Add a new vehicle
// =====================
router.post("/", async (req, res) => {
    const { plateNumber, vehicleType, userId } = req.body;

    // Validate input
    if (!plateNumber || !vehicleType || !userId) {
        return res.status(400).json({ error: "plateNumber, vehicleType, and userId are required" });
    }

    try {
        const [result] = await pool.query(
            "INSERT INTO vehicles (plateNumber, vehicleType, userId) VALUES (?, ?, ?)",
            [plateNumber, vehicleType, userId]
        );

        res.status(201).json({
            message: "Vehicle added successfully",
            vehicle: { vehicleId: result.insertId, plateNumber, vehicleType, userId }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

// =====================
// Get all vehicles
// =====================
router.get("/", async (req, res) => {
    try {
        const [vehicles] = await pool.query("SELECT * FROM vehicles");
        res.status(200).json({ vehicles });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

// =====================
// Get a vehicle by ID
// =====================
router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await pool.query("SELECT * FROM vehicles WHERE vehicleId = ?", [id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Vehicle not found" });
        }
        res.status(200).json({ vehicle: rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

// =====================
// Update a vehicle
// =====================
router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { plateNumber, vehicleType } = req.body;

    try {
        const [result] = await pool.query(
            "UPDATE vehicles SET plateNumber = ?, vehicleType = ? WHERE vehicleId = ?",
            [plateNumber, vehicleType, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Vehicle not found" });
        }

        res.status(200).json({ message: `Vehicle ${id} updated successfully` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

// =====================
// Delete a vehicle
// =====================
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.query("DELETE FROM vehicles WHERE vehicleId = ?", [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Vehicle not found" });
        }
        res.status(200).json({ message: `Vehicle ${id} deleted successfully` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
    }
});

export default router;
