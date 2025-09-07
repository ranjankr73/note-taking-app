import { User } from "../models/user.model.js";
import { File } from "../models/file.model.js";
import cloudinary from "../config/cloudinary.config.js";

const uploadFile = async (req, res) => {
    try {
        const userId = req.userId;
        const { originalname, filename, path, mimetype, size  } = req.file;

        const public_id = filename.split('/')[1];

        const file = new File({
            title: originalname,
            public_id: public_id,
            path,
            mimetype,
            size
        });

        await file.save();

        await User.findByIdAndUpdate(
            userId, 
            { $push : { files: file._id } },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            message: "File uploaded successfully",
            data: file
        });
    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while uploading file"
        });
    }
}

const getAllFiles = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId)
                                .populate('files', 'title public_id path mimetype size');
        const files = user.files;

        return res.status(200).json({
            success: true,
            message: "Files fetched successfully",
            data: {
                count: files.length,
                files: files
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching all the files"
        });
    }
}

// Make it into transaction -> Only delete file if it is deleted from file, user and cloudinary
const deleteFile = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        
        const file = await File.findOne({ public_id: id });
        if(!file){
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        const user = await User.findOne({ _id: userId, files: file._id });
        if(!user){
            return res.status(403).json({
                success: false,
                message: "Unauthorized: Can't delete file"
            });
        }

        await User.findByIdAndUpdate(userId, { $pull: { files: file._id } }, { new: true });
        await File.findByIdAndDelete(file._id);

        await cloudinary.uploader.destroy(id);

        return res.status(200).json({
            success: true,
            message: "File deleted successfully",
            file: id
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while deleting file"
        });
    }
}

export { uploadFile, getAllFiles, deleteFile };