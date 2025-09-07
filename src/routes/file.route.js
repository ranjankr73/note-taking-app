import express from 'express';
import { upload } from '../middlewares/upload.middleware.js';
import { deleteFile, getAllFiles, uploadFile } from '../controllers/file.controller.js';
import { authorize } from '../middlewares/auth.middleware.js';

const fileRouter = express.Router();

fileRouter.post('/upload', authorize, upload.single('files'), uploadFile);
fileRouter.get('/', authorize, getAllFiles);
fileRouter.delete('/:id', authorize, deleteFile);

export default fileRouter;