import { sendWelcomeEmail, sendOTPEmail } from "../utilities/mailer.js";
import Customer from "../models/customer.js";
import bcrypt from "bcryptjs";
import Bvn from "../models/Bvn.js";
import Account from "../models/Account.js";
import { generateToken } from "../utilities/token_gen.js";
import { createBVN, createNibssAccount } from "../NibssAdapter/nibssServices.js";

// Register
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, dob } = req.body;

    const existingUser = await Customer.findOne({ // ← Customer, not User
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({ status: "error", message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await Customer.create({ // ← Customer, not User
      firstName, lastName, email, phone, password: hashedPassword, dob
    });

    const bvn = await createBVN({ firstName, lastName, dob, phone });

    const accountResponse = await createNibssAccount({ bvn, dob });

    if (!accountResponse || accountResponse.status !== "success") {
      throw new Error("Failed to create NIBSS account");
    }

    const accountNumber = accountResponse?.account?.accountNumber;
    if (!accountNumber) throw new Error("No account number returned");

    const bvnRecord = await Bvn.create({
      user: user._id, bvn, firstName, lastName, dob, phone,
      status: "verified", rawResponse: null
    });

    await Account.create({
      user: user._id, bvn: bvnRecord._id, accountNumber,
      accountName: `${firstName} ${lastName}`, rawResponse: accountResponse
    });
    // Send welcome email
await sendWelcomeEmail({
  email,
  firstName,
  accountNumber
});

    return res.status(201).json({
      status: "success",
      message: "User created successfully",
      data: { bvn, accountNumber }
    });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Customer.findOne({ email }).select("+password"); // ← Customer

    if (!user) {
      return res.status(400).json({ status: "error", message: "Invalid credentials" });
    }

    if (user.isLocked) {
      return res.status(403).json({ status: "error", message: "Account is locked" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 3) user.isLocked = true;
      await user.save();
      return res.status(400).json({ status: "error", message: "Invalid credentials" });
    }

    user.failedLoginAttempts = 0;
    await user.save();

    const token = generateToken(user);

    return res.status(200).json({ status: "success", token });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

// Get Profile
export const getProfile = async (req, res) => {
  try {
    const user = await Customer.findById(req.user.id); // ← Customer
    return res.status(200).json({ status: "success", data: user });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};

// Set Transaction PIN
export const setTransactionPin = async (req, res) => {
  try {
    const { pin } = req.body;

    if (!/^\d{4}$/.test(pin)) {
      return res.status(400).json({ status: "error", message: "PIN must be 4 digits" });
    }

    const hashedPin = await bcrypt.hash(pin, 10);

    await Customer.findByIdAndUpdate( // ← Customer
      req.user.id,
      { transactionPin: hashedPin },
      { new: true }
    );

    return res.status(200).json({ status: "success", message: "Transaction PIN set successfully" });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
};