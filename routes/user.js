import { Router } from "express";
import bcrypt from "bcrypt";
import { requireAuth } from "../middleware/requrieAuth.js";
import { requireAdmin } from "../middleware/requrieAdmin.js";
import db from "../utils/db.js";
const router = Router();

router.get("/",requireAdmin,async(req,res)=>{
    try {
        const result= await db.query(
            "SELECT user_id, email, role FROM users ORDER BY user_id"
        )
        return res.status(200).json(result.rows);
    } catch (error) {
        return res.status(500).json({error:error.message})
    }
})
router.get("/:id",requireAdmin,async(req,res)=>{
   try {
    const result= await db.query("SELECT user_id, email, role FROM users WHERE user_id=$1",[req.params.id]);
    const user=result.rows[0];
    if(!user){
        return res.status(404).json({error:"User not found"})
    }
    return res.status(200).json(user);
   } catch (error) {
    return res.status(500).json({error:error.message})
   }
})

router.post("/",requireAuth,async(req,res)=>{
    const email= String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "")
    const role = req.user.role === "admin" && req.body.role === "admin" ? "admin" : "user";
    if(!email||!password){
        return res.status(400).json({error:"Email and password are required"})
    }
    try {
        const hash = await bcrypt.hash(password,10);
        const result = await db.query(
            "INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING user_id, email, role",
            [email, hash, role]
        );
        return res.status(201).json(result.rows[0])
    }
    catch (error) {
        if(error.code === '23505'){
            return res.status(400).json({error:"Email already exists"})
        }
        return res.status(500).json({error:"Internal server error"})
    }
})
router.put("/:id", requireAuth, async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email) {
        return res.status(400).json({error: "Email is required"});
    }
    try {
        const hash = password ? await bcrypt.hash(password, 10) : null;
        const result = await db.query(
            `UPDATE users
             SET email = $1,
                 password = COALESCE($2, password)
             WHERE user_id = $3
             RETURNING user_id, email, role`,
            [email, hash, req.params.id]
        );
        const user = result.rows[0];
        if (!user) {
            return res.status(404).json({error: "User not found"});
        }
        return res.status(200).json(user);
    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).json({error: "Email already exists"});
        }
        return res.status(500).json({error: error.message});
    }
});

router.delete("/:id", requireAuth, async (req, res) => {
    try {
        const result = await db.query(
            "DELETE FROM users WHERE user_id = $1 RETURNING user_id",
            [req.params.id]
        );
        if (!result.rows[0]) {
            return res.status(404).json({error: "User not found"});
        }
        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({error: error.message});
    }
});
export default router;