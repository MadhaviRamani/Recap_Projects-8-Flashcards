import "./env.js";
import { connectDB } from "./db.js";
import { createApp } from "./app.js";


const PORT = Number(process.env.PORT ) ||3001;
await connectDB(process.env.MONGODB_URI!); 

createApp().listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
