// routes/customer.routes.js
import express from "express";
import { auth } from "../middleware/auth.js";
import { getProfile, setTransactionPin } from "../controller/customerController.js";

const router = express.Router();

// Get customer profile
router.get("/profile", auth, getProfile);

// Set transaction PIN
router.post("/set-pin", auth, setTransactionPin);

export default router;