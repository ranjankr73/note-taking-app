import mongoose from "mongoose";

export const connectDB = async (req, res) => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        
        if(mongoose.connection){
            console.log("Database is connected.");
        }
    } catch (error) {
        console.log("Error while connecting to database", error);
    }
}