import bcrypt from 'bcryptjs';

import { User } from '../models/user.model.js';
import { generateAccessToken, generateRefreshToken } from '../utils/tokenGenerator.js';

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if(!name || !email || !password){
            return res.status(403).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email: email });
        if(existingUser){
            return res.status(403).json({
                success: false,
                message: "User already exists"
            });
        }

        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        const accessToken = generateAccessToken(name, email);
        const refreshToken = generateRefreshToken(name, email);

        return res
                .cookie('accessToken', accessToken, { maxAge: 60*60*1000 })
                .cookie('refreshToken', refreshToken, { maxAge: 24*60*60*1000 })
                .status(201)
                .json({
                    success: true,
                    message: "User registered successfully",
                    data: user
                });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while registering new user"
        });
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if(!email || !password){
            return res.status(200).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email: email });
        if(!existingUser){
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if(!isPasswordValid){
            return res.status(403).json({
                success: false,
                message: "Password is invalid"
            });
        }

        const accessToken = generateAccessToken(existingUser.name, existingUser.email);
        const refreshToken = generateRefreshToken(existingUser.name, existingUser.email);

        res
        .cookie("accessToken", accessToken, { maxAge: 60*60*100 })
        .cookie("refreshToken", refreshToken, { maxAge: 24*60*60*1000 })
        .status(200)
        .json({
            success: true,
            message: "User logged in successfully",
            user: existingUser
        });
        
    } catch (error) {
        console.error(error);
        res.status(200).json({
            success: false,
            message: "Internal server error while signing in"
        });
    }
}

export { register, login };