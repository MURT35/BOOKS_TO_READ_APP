// authenticate the user
import jwt from 'jsonwebtoken'
export function requireAuth(req,res,next){
    const header = req.headers.authorization || ""
    const [scheme, token] = header.split(" ")
    if(!token || scheme.toLowerCase() !== "bearer"){
        return res.status(401).json({error:"Unauthorized"})
    }
    try {
        const payload = jwt.verify(token,process.env.JWT_SECRET)
        req.user = {
            user_id: payload.user_id,
            role: payload.role
        }
        next()
    } catch (error) {
        return res.status(401).json({error:"invalid token"})
    }
}