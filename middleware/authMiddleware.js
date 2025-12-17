import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    const authHeader = req.headers["Authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Access denied" });

    jwt.verify(token, "your_secret_key", (err, user) => {
        if (err) return res.status(403).json({ error: "Invalid token" });
        req.user = user;
        next();
    });
};

export const isManager = (req, res, next) => {
    if (req.user.role !== "ParkingManager") return res.status(403).json({ error: "Managers only" });
    next();
};

export const isDriver = (req, res, next) => {
    if (req.user.role !== "Driver") return res.status(403).json({ error: "Drivers only" });
    next();
};
