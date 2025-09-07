import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';

export const authorize = async (req, res, next) =>{
    try {
        const { accessToken } = req.cookies;
        if(!accessToken){
            return res.status(404).json({
                success: false,
                message: "Access Token not found"
            });
        }

        const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
        if(!decoded){
            return res.status(403).json({
                success: false,
                message: "Unauthorized access"
            });
        }   

        const user = await User.findOne({ email: decoded.user.email });
        if(!user){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        req.userId = user._id;
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while decoding token"
        });
    }
}