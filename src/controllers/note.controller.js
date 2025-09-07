import { marked } from "marked";
import { Note } from "../models/note.model.js";
import { User } from "../models/user.model.js";
import { extractUrlsFromMarkdown } from "../utils/linkExtractor.js";

const createNote = async (req, res) => {
  try {
    const userId = req.userId;
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    const urls = extractUrlsFromMarkdown(content);

    let validAttachments = [];
    if (urls && urls.length > 0) {
        const user = await User.findById(userId).populate("files", "path");
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: "User not found" 
            });
        }

        validAttachments = user.files
            .filter((file) => urls.includes(file.path))
            .map((file) => file._id);
    }

    const note = new Note({
      title,
      content,
      attachments: validAttachments
    });

    await note.save();

    await User.findByIdAndUpdate(userId, { $push: { notes: note._id }}, { new: true });

    return res.status(201).json({
      success: true,
      message: "Note saved successfully",
      data: note,
    });
  } catch (error) {
    console.error("Error creating note:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while saving note",
    });
  }
};

const getAllNotes = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId).populate('notes', 'title content attachments');
        const notes = user.notes;
       
        return res.status(200).json({
            success: true,
            message: "Notes fetched successfully",
            data: {
                count: notes.length,
                notes: notes
            }
        });
    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching all notes"
        });
    }
};

const getNote = async (req, res) => {
    try {
        const userId = req.userId;
        const noteId = req.params.id;

        const user = await User.findById(userId).select('notes');
        const isPresent = user.notes.find((id) => id.toString() === noteId);
        if(!isPresent){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }
        
        const note = await Note.findById(noteId);

        return res.status(200).json({
            success: true,
            message: "Note fetched successfully",
            data: note
        });
    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while fetching note by id"
        });
    }
};

const renderNote = async (req, res) => {
    try {
        const userId = req.userId;
        const noteId = req.params.id;

        const note = await Note.findById(noteId);
        if(!note){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }

        const user = await User.findOne({ _id: userId, notes: note._id });
        if(!user){
            return res.status(403).json({
                success: false,
                message: "Unauthorized: Can't render this note"
            });
        }

        const markdown = note.content;
        const htmlContent = marked(markdown);

        res.send(htmlContent);

        return res.status(200).json({
            success: true,
            message: "Note rendered successfully",
            data: htmlContent
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error while rendering note"
        });
    }
}

const deleteNote = async (req, res) => {
    try {
        const userId = req.userId;
        const noteId = req.params.id;

        const note = await Note.findById(noteId);
        if(!note){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }

        const user = await User.findOne({ _id: userId, files: note._id });
        if(!user){
            return res.status(404).json({
                success: false,
                message: "Unauthorized: Can't delete note"
            });
        }

        await User.findByIdAndUpdate(userId, { $pull: { notes: note._id }}, { new: true });
        await Note.findByIdAndDelete(note._id);

        return res.status(200).json({
            success: false,
            message: "Note deleted successfully"
        });
    } catch (error) {
        console.error("Error: ", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while deleting note"
        });
    }
};

export { createNote, getAllNotes, getNote, renderNote, deleteNote };