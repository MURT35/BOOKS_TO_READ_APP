import { Router } from "express";
import bcrypt from "bcrypt";
import { body, param } from "express-validator";
import { requireAuth } from "../middleware/requrieAuth.js";
import { requireAdmin } from "../middleware/requrieAdmin.js";
import { validate } from "../middleware/validate.js";
import db from "../utils/db.js";

const router = Router();

const userIdRule = param("id")
  .isInt({ min: 1 })
  .withMessage("User id must be a positive integer");

const emailRule = body("email")
  .trim()
  .isEmail()
  .withMessage("A valid email is required")
  .isLength({ max: 255 })
  .withMessage("Email must be at most 255 characters");

function canManageUser(req, res) {
  const targetId = Number(req.params.id);
  const isSelf = targetId === Number(req.user.user_id);
  const isAdmin = req.user.role === "admin";
  if (!isSelf && !isAdmin) {
    res.status(403).json({ error: "You can only change your own account" });
    return false;
  }
  return true;
}

router.get("/", requireAdmin, async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT user_id, email, role FROM users ORDER BY user_id"
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get(
  "/:id",
  requireAdmin,
  userIdRule,
  validate,
  async (req, res, next) => {
    try {
      const result = await db.query(
        "SELECT user_id, email, role FROM users WHERE user_id = $1",
        [req.params.id]
      );
      const user = result.rows[0];
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/",
  requireAdmin,
  emailRule,
  body("password")
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be at least 8 characters"),
  body("role")
    .optional()
    .isIn(["admin", "user"])
    .withMessage("Role must be admin or user"),
  validate,
  async (req, res, next) => {
    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);
    const role = req.body.role === "admin" ? "admin" : "user";
    try {
      const hash = await bcrypt.hash(password, 10);
      const result = await db.query(
        "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING user_id, email, role",
        [email, hash, role]
      );
      return res.status(201).json(result.rows[0]);
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ error: "Email already exists" });
      }
      next(error);
    }
  }
);

router.put(
  "/:id",
  requireAuth,
  userIdRule,
  emailRule,
  body("password")
    .optional({ values: "falsy" })
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be at least 8 characters"),
  body("role")
    .optional()
    .isIn(["admin", "user"])
    .withMessage("Role must be admin or user"),
  validate,
  async (req, res, next) => {
    if (!canManageUser(req, res)) {
      return;
    }

    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password || "");
    const wantsRoleChange = req.body.role !== undefined;
    if (wantsRoleChange && req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const hash = password ? await bcrypt.hash(password, 10) : null;
      const result = await db.query(
        `UPDATE users
         SET email = $1,
             password = COALESCE($2, password),
             role = COALESCE($3, role)
         WHERE user_id = $4
         RETURNING user_id, email, role`,
        [
          email,
          hash,
          req.user.role === "admin" && wantsRoleChange ? req.body.role : null,
          req.params.id,
        ]
      );
      const user = result.rows[0];
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(200).json(user);
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ error: "Email already exists" });
      }
      next(error);
    }
  }
);

router.delete(
  "/:id",
  requireAuth,
  userIdRule,
  validate,
  async (req, res, next) => {
    if (!canManageUser(req, res)) {
      return;
    }
    try {
      const result = await db.query(
        "DELETE FROM users WHERE user_id = $1 RETURNING user_id",
        [req.params.id]
      );
      if (!result.rows[0]) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
