import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import authRouter from './routes/auth.route.js'
import fileRouter from './routes/file.route.js';
import noteRouter from './routes/note.route.js';
import grammarRouter from './routes/grammar.route.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/files', fileRouter);
app.use('/api/v1/notes', noteRouter);
// app.use('/api/v1/grammar', grammarRouter);

export default app;