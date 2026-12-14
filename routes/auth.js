import { Router } from "express";
import { requireAuth } from "../middleware/requrieAuth.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from '../db/db.js';
const router = Router();
// create a new user
router.post('/register',async(req,res)=>{
    const email= String(req.body.email).trim().toLowerCase();
    const password = String(req.body.password)
    if(!email||!password){
        return res.status(400).json({error:"Email and password are required"})
    }
    const hash = await bcrypt.hash(password,10)
    try {
        await db.query(`INSERT INTO users (email,password) VALUES ($1,$2,'user')`,[email,hash])
    return res.status(201).json({message:"User created successfully"})
    } catch (error) {
        if(error.code === '23505'){
            return res.status(400).json({error:"Email already exists"})
        }
        return res.status(500).json({error:"Internal server error"})
    }



})
export default router;