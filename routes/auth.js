import { Router } from "express";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from "../utils/db.js";
const router = Router();

// create a new user(singup)
router.post('/register',async(req,res)=>{
    const email= String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "")
    if(!email||!password){
        return res.status(400).json({error:"Email and password are required"})
    }
    const hash = await bcrypt.hash(password,10)
    try {
        await db.query(`INSERT INTO users (email,password,role) VALUES ($1,$2,$3)`,[email,hash,"user"])
    return res.status(201).json({message:"User created successfully"})
    } catch (error) {
        if(error.code === '23505'){
            return res.status(400).json({error:"Email already exists"})
        }
        return res.status(500).json({error:"Internal server error"})
    }
})
//login
router.post('/login',async(req,res)=>{
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "")
    if(!email || !password){
        return res.status(400).json({error:"Email and password are required"})
    }
   try {
const result = await db.query(`SELECT * FROM users WHERE email = $1`,[email])
const user = result.rows[0]
if(!user|| !await bcrypt.compare(password,user.password)){
    return res.status(401).json({error:"Invalid email or password"})
}
const token = jwt.sign({user_id:user.user_id,email:user.email,role:user.role},process.env.JWT_SECRET,{expiresIn:"1h"})
return res.status(200).json({token})
    
   } catch (error) {
    console.error(error)
    return res.status(500).json({error:"Internal server error"})
    
   }
})
export default router;