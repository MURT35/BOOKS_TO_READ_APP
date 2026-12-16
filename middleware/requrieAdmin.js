import jwt from "jsonwebtoken";
import db from "../utils/db.js";

export async function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (!token || scheme.toLowerCase() !== "bearer") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ error: "invalid token" });
  }
  try {
    const result = await db.query(
      "SELECT user_id, role FROM users WHERE email = $1",
      [payload.email]
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    req.user = { user_id: user.user_id, role: user.role };
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
}