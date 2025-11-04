import express from "express";
import dotenv from "dotenv";
import authRouter from "./routes/authRouter.js";
import chatRouter from "./routes/chatRoutes.js";
import cors from "cors";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors(
    {
        origin: true,
        allowedHeaders: "*",
        credentials: true
    }
))
app.use("/auth", authRouter);
app.use("/api/chats", chatRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ 
    message: err.message || "Internal server error" 
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
