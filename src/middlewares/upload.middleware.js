import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.config.js';

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "note_app_files",
        allowed_formats: ["jpg", "png", "jpeg", "pdf"],
        public_id: (req, file) => Date.now() + '-' + file.originalname
    }
});

export const upload = multer({ storage });