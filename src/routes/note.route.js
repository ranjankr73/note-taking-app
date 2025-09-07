import express from "express";
import { authorize } from "../middlewares/auth.middleware.js";
import { createNote, deleteNote, getAllNotes, getNote, renderNote } from "../controllers/note.controller.js";

const noteRouter = express.Router();

noteRouter.post('/', authorize, createNote);
noteRouter.get('/', authorize, getAllNotes);
noteRouter.get('/:id', authorize, getNote); // for backend access only
noteRouter.get('/:id/render', authorize, renderNote);
noteRouter.delete('/:id', authorize, deleteNote);

export default noteRouter;