import { Router } from "express";
import { signUp, login } from "../controllers/authController.js";

const authRouter = Router();

authRouter.post("/sign-up", signUp);
authRouter.post("/login", login);

export default authRouter;
