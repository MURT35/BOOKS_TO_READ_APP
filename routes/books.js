import { Router } from "express";
import { body, param, query } from "express-validator";
import db from "../utils/db.js";
import { requireAuth } from "../middleware/requrieAuth.js";
import { requireAdmin } from "../middleware/requrieAdmin.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const bookIdRule = param("id")
  .isInt({ min: 1 })
  .withMessage("Book id must be a positive integer");

const bookBodyRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 255 })
    .withMessage("Title must be at most 255 characters"),
  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required")
    .isLength({ max: 100 })
    .withMessage("Category must be at most 100 characters"),
  body("description")
    .optional({ values: "null" })
    .isString()
    .withMessage("Description must be text"),
  body("cover")
    .optional({ values: "null" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Cover must be at most 255 characters"),
];

router.get(
  "/",
  requireAuth,
  query("category")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Category must be at most 100 characters"),
  query("q")
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage("Search text must be at most 255 characters"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  query("offset")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Offset must be 0 or greater"),
  validate,
  async (req, res, next) => {
    try {
      const conditions = [];
      const values = [];

      if (req.query.category) {
        values.push(req.query.category);
        conditions.push(`category = $${values.length}`);
      }
      if (req.query.q) {
        values.push(`%${req.query.q}%`);
        conditions.push(`title ILIKE $${values.length}`);
      }

      let sql =
        "SELECT book_id, title, date_added, category, description, cover FROM books";
      if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(" AND ")}`;
      }
      sql += " ORDER BY book_id";

      if (req.query.limit) {
        values.push(Number(req.query.limit));
        sql += ` LIMIT $${values.length}`;
      }
      if (req.query.offset) {
        values.push(Number(req.query.offset));
        sql += ` OFFSET $${values.length}`;
      }

      const result = await db.query(sql, values);
      return res.status(200).json(result.rows);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/suggestions",
  requireAuth,
  query("category")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Category must be at most 100 characters"),
  validate,
  async (req, res, next) => {
    try {
      const values = [req.user.user_id];
      let sql = `
        SELECT b.book_id, b.title, b.date_added, b.category, b.description, b.cover
        FROM books b
        LEFT JOIN reading_status rs
          ON rs.book_id = b.book_id AND rs.user_id = $1
        WHERE rs.book_id IS NULL
      `;
      if (req.query.category) {
        values.push(req.query.category);
        sql += ` AND b.category = $${values.length}`;
      }
      sql += " ORDER BY b.book_id";
      const result = await db.query(sql, values);
      return res.status(200).json(result.rows);
    } catch (error) {
      next(error);
    }
  }
);

router.get("/:id", requireAuth, bookIdRule, validate, async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT book_id, title, date_added, category, description, cover FROM books WHERE book_id = $1",
      [req.params.id]
    );
    const book = result.rows[0];
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    return res.status(200).json(book);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  requireAdmin,
  ...bookBodyRules,
  validate,
  async (req, res, next) => {
    const title = req.body.title.trim();
    const category = req.body.category.trim();
    const description = req.body.description ?? null;
    const cover = req.body.cover?.trim() ? req.body.cover.trim() : null;
    try {
      const result = await db.query(
        "INSERT INTO books (title, category, description, cover) VALUES ($1, $2, $3, $4) RETURNING book_id, title, date_added, category, description, cover",
        [title, category, description, cover]
      );
      return res.status(201).json(result.rows[0]);
    } catch (error) {
      next(error);
    }
  }
);

router.put(
  "/:id",
  requireAdmin,
  bookIdRule,
  ...bookBodyRules,
  validate,
  async (req, res, next) => {
    const title = req.body.title.trim();
    const category = req.body.category.trim();
    const description =
      req.body.description === undefined ? null : req.body.description;
    const cover =
      req.body.cover === undefined || req.body.cover === null
        ? null
        : req.body.cover.trim() || null;
    try {
      const result = await db.query(
        `UPDATE books
         SET title = $1,
             category = $2,
             description = COALESCE($3, description),
             cover = COALESCE($4, cover)
         WHERE book_id = $5
         RETURNING book_id, title, date_added, category, description, cover`,
        [title, category, description, cover, req.params.id]
      );
      const book = result.rows[0];
      if (!book) {
        return res.status(404).json({ error: "Book not found" });
      }
      return res.status(200).json(book);
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  "/:id",
  requireAdmin,
  bookIdRule,
  validate,
  async (req, res, next) => {
    try {
      const result = await db.query(
        "DELETE FROM books WHERE book_id = $1 RETURNING book_id",
        [req.params.id]
      );
      if (!result.rows[0]) {
        return res.status(404).json({ error: "Book not found" });
      }
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;
