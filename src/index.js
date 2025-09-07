import dotenv from 'dotenv';

import app from './app.js';
import { connectDB } from './database/mongodb.js';

dotenv.config();

await connectDB();

app.get('/', (req, res) => {
    res.send("Welcome to the NOTE TAKING APP");
});

app.listen(process.env.PORT, async () => {
    console.log(`Server is running on PORT ${process.env.PORT}`);
});

export default app;