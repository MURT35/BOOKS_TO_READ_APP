import db from "../utils/db.js";
import { requireAuth } from "./requrieAuth.js";

export function requireAdmin(req, res, next) {
  requireAuth(req, res, async () => {
    try {
      const result = await db.query(
        "SELECT user_id, email, role FROM users WHERE user_id = $1",
        [req.user.user_id]
      );
      const user = result.rows[0];
      if (!user) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      req.user = {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
      };
      if (user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      next();
    } catch (error) {
      next(error);
    }
  });
}
