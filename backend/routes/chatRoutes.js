import { Router } from "express";
import { verifyToken } from "../middleware/verifyToken.js";
import {
  createNewChat,
  getAllChats,
  getChatMessages,
  sendMessage,
} from "../controllers/chatController.js";

const chatRouter = Router();

chatRouter.post("/", verifyToken, createNewChat);
chatRouter.get("/", verifyToken, getAllChats);
chatRouter.get("/:chatId", verifyToken, getChatMessages);
chatRouter.post("/:chatId", verifyToken, sendMessage);

export default chatRouter;
