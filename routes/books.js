import { Router } from "express";
import db from "../utils/db.js";
import {requireAuth} from "../middleware/requrieAuth.js";
const router = Router();
router.get("/",requireAuth,async(req,res)=>{
    try {
        const result=await db.query("SELECT * FROM books ORDER BY book_id");
        return res.status(200).json(result.rows);
    } catch (error) {
        return res.status(500).json({error:error.message})
    }

})
router.get("/:id",requireAuth,async(req,res)=>{
try {
    const result= await db.query("SELECT * FROM books WHERE book_id=$1",[req.params.id]);
    const book=result.rows[0];
    if(!book){
        return res.status(404).json({error:"Book not found"})
    }
    return res.status(200).json(book);
    
} catch (error) {
    return res.status(500).json({error:error.message})
}

})
router.post("/",requireAuth,async(req,res)=>{
    const title = req.body.title;
    const category = req.body.category;
    const description = req.body.description || null;

    if(!title||!category){
        return res.status(400).json({error:"Title and category are required"})
    }
    try {
        const result = await db.query(
            "INSERT INTO books (title, category, description) VALUES ($1, $2, $3) RETURNING book_id, title, date_added, category, description",
            [title, category, description]
          );
          return res.status(201).json(result.rows[0]);
    } catch (error) {
        return res.status(500).json({error:error.message})
    }
})
router.put("/:id", requireAuth, async (req, res) => {
    const title = req.body.title;
    const category = req.body.category;
    if (!title || !category) {
      return res.status(400).json({ error: "Title and category are required" });
    }
    try {
      const result = await db.query(
        "UPDATE books SET title = $1, category = $2 WHERE book_id = $3 RETURNING book_id, title, date_added, category, description",
        [title, category, req.params.id]
      );
      const book = result.rows[0];
      if (!book) {
        return res.status(404).json({ error: "Book not found" });
      }
      return res.status(200).json(book);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  });

  router.delete("/:id", requireAuth, async (req, res) => {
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
      return res.status(500).json({ error: error.message });
    }
  });
  export default router;