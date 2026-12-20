import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { body } from "express-validator";
import db from "../utils/db.js";
import { requireAuth } from "../middleware/requrieAuth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const emailRule = body("email")
  .trim()
  .isEmail()
  .withMessage("A valid email is required")
  .isLength({ max: 255 })
  .withMessage("Email must be at most 255 characters");

router.post(
  "/register",
  emailRule,
  body("password")
    .isLength({ min: 8, max: 72 })
    .withMessage("Password must be at least 8 characters"),
  validate,
  async (req, res, next) => {
    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);
    try {
      const hash = await bcrypt.hash(password, 10);
      const result = await db.query(
        "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING user_id, email, role",
        [email, hash, "user"]
      );
      return res.status(201).json({
        message: "User created successfully",
        user: result.rows[0],
      });
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).json({ error: "Email already exists" });
      }
      next(error);
    }
  }
);

router.post(
  "/login",
  emailRule,
  body("password").notEmpty().withMessage("Password is required"),
  validate,
  async (req, res, next) => {
    const email = String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password);
    try {
      const result = await db.query("SELECT * FROM users WHERE email = $1", [
        email,
      ]);
      const user = result.rows[0];
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      const token = jwt.sign(
        { user_id: user.user_id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );
      return res.status(200).json({
        token,
        user: {
          user_id: user.user_id,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT user_id, email, role FROM users WHERE user_id = $1",
      [req.user.user_id]
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
