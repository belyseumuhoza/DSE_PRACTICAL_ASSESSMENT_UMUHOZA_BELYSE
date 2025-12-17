import db from "../config/db.js";

// ENTRY
export const recordEntry = (req, res) => {
  const { vehicleId } = req.body;

  db.query(
    "INSERT INTO parking_records (entryTime, vehicleId, recordedBy) VALUES (NOW(), ?, ?)",
    [vehicleId, req.user.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Vehicle entry recorded" });
    }
  );
};

// EXIT + FEE CALCULATION
export const recordExit = (req, res) => {
  const { recordId } = req.body;

  db.query(
    "SELECT entryTime FROM parking_records WHERE recordId=?",
    [recordId],
    (err, data) => {
      const entry = new Date(data[0].entryTime);
      const exit = new Date();

      let hours = Math.ceil((exit - entry) / (1000 * 60 * 60));
      let amount = hours <= 1 ? 1500 : 1500 + (hours - 1) * 1000;

      db.query(
        "UPDATE parking_records SET exitTime=NOW(), totalHours=?, totalAmount=? WHERE recordId=?",
        [hours, amount, recordId],
        () => res.json({ hours, amount })
      );
    }
  );
};
