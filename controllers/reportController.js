import db from "../config/db.js";

export const dailyReport = (req, res) => {
  db.query(
    "SELECT DATE(entryTime) as date, SUM(totalAmount) as revenue FROM parking_records GROUP BY DATE(entryTime)",
    (err, data) => res.json(data)
  );
};

export const monthlyReport = (req, res) => {
  db.query(
    "SELECT MONTH(entryTime) as month, SUM(totalAmount) as revenue FROM parking_records GROUP BY MONTH(entryTime)",
    (err, data) => res.json(data)
  );
};
