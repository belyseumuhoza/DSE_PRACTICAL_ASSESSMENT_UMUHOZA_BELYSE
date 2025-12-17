import db from "../config/db.js";

export const addVehicle = (req, res) => {
  const { plateNumber, vehicleType, userId } = req.body;

  db.query(
    "INSERT INTO vehicles (plateNumber, vehicleType, userId) VALUES (?,?,?)",
    [plateNumber, vehicleType, userId],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Vehicle added" });
    }
  );
};
