export const isManager = (req, res, next) => {
  if (req.user.role !== "MANAGER")
    return res.status(403).json("Access denied");
  next();
};
