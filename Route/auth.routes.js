// routes/auth.routes.js
import express from "express";
import { register, login } from "../controller/customerController.js";

const router = express.Router();

// Register (includes BVN + Account creation)
router.post("/register", register);

// Login
router.post("/login", login);

export default router;