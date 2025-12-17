import mysql from "mysql2";

export const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",      // <-- replace with your MySQL password
    database: "dse_nscps"  // <-- replace with your database name
});

db.connect((err) => {
    if (err) throw err;
    console.log("MySQL Connected...");
});
