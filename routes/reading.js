import { Router } from "express";
import { body, param, query } from "express-validator";
import db from "../utils/db.js";
import { requireAuth } from "../middleware/requrieAuth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const bookIdRule = param("bookId")
  .isInt({ min: 1 })
  .withMessage("Book id must be a positive integer");

router.get(
  "/",
  requireAuth,
  query("status")
    .optional()
    .isIn(["read", "want-to-read"])
    .withMessage("Status must be read or want-to-read"),
  validate,
  async (req, res, next) => {
    try {
      const values = [req.user.user_id];
      let sql = `
        SELECT b.book_id, b.title, b.category, b.description, b.date_added, b.cover, rs.status
        FROM reading_status rs
        JOIN books b ON b.book_id = rs.book_id
        WHERE rs.user_id = $1
      `;
      if (req.query.status) {
        values.push(req.query.status);
        sql += ` AND rs.status = $${values.length}`;
      }
      sql += " ORDER BY b.book_id";
      const result = await db.query(sql, values);
      return res.status(200).json(result.rows);
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/:bookId",
  requireAuth,
  bookIdRule,
  body("status")
    .isIn(["read", "want-to-read"])
    .withMessage("Status must be read or want-to-read"),
  validate,
  async (req, res, next) => {
    try {
      const result = await db.query(
        `INSERT INTO reading_status (user_id, book_id, status)
         VALUES ($1, $2, $3)
         ON CONFLICT (user_id, book_id)
         DO UPDATE SET status = EXCLUDED.status
         RETURNING user_id, book_id, status`,
        [req.user.user_id, req.params.bookId, req.body.status]
      );
      return res.status(200).json(result.rows[0]);
    } catch (error) {
      if (error.code === "23503") {
        return res.status(404).json({ error: "Book not found" });
      }
      next(error);
    }
  }
);

router.delete(
  "/:bookId",
  requireAuth,
  bookIdRule,
  validate,
  async (req, res, next) => {
    try {
      const result = await db.query(
        "DELETE FROM reading_status WHERE user_id = $1 AND book_id = $2 RETURNING book_id",
        [req.user.user_id, req.params.bookId]
      );
      if (!result.rows[0]) {
        return res.status(404).json({ error: "Book is not on your reading list" });
      }
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
