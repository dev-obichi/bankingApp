// nibssAdapter/nibssService.js
import axios from "axios";

const BASE_URL = "https://nibssbyphoenix.onrender.com";

// Create a reusable axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000 // 10 seconds
});

//  Get Token (with better error handling)
export const getNibssToken = async () => {
  try {
    const res = await api.post("/auth/token", {
      apiKey: process.env.NIBSS_API_KEY,
      apiSecret: process.env.NIBSS_API_SECRET
    });

    if (!res.data?.access_token) {
      throw new Error("No token returned from NIBSS");
    }

    return res.data.access_token;
  } catch (err) {
    console.error("NIBSS AUTH ERROR:", err.response?.data || err.message);
    throw new Error("Failed to authenticate with NIBSS");
  }
};

// Generate BVN (still mock-safe)
export const generateBVN = () => {
  return Math.floor(10000000000 + Math.random() * 90000000000).toString();
};

// Create BVN
export const createBVN = async (data) => {
  try {
    if (!data) throw new Error("BVN data is required");

    const bvn = generateBVN();

    await api.post("/api/insertBvn", {
      bvn,
      ...data
    });

    return bvn;
  } catch (err) {
    console.error("BVN ERROR:", err.response?.data || err.message);
    throw new Error("BVN creation failed");
  }
};

// 🏦 Create Account
export const createNibssAccount = async ({ bvn, dob }) => {
  try {
    if (!bvn || !dob) {
      throw new Error("BVN and DOB are required");
    }

    const token = await getNibssToken();

    const res = await api.post(
      "/api/account/create",
      {
        kycType: "BVN",
        kycID: bvn,
        dob
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    return res.data;
  } catch (err) {
    console.error("ACCOUNT ERROR:", err.response?.data || err.message);
    throw new Error("Account creation failed");
  }
};

// 🔍 Name Enquiry
export const nameEnquiry = async (accountNumber) => {
  try {
    if (!accountNumber) {
      throw new Error("Account number is required");
    }

    const token = await getNibssToken();

    const res = await api.get(`/api/account/name-enquiry/${accountNumber}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    return res.data;
  } catch (err) {
    console.error("NAME ENQUIRY ERROR:", err.response?.data || err.message);
    throw new Error("Name enquiry failed");
  }
};

// 💸 Transfer
export const transferFunds = async (payload) => {
  try {
    if (!payload) throw new Error("Transfer payload is required");

    const token = await getNibssToken();

    const res = await api.post("/api/transfer", payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    return res.data;
  } catch (err) {
    console.error("TRANSFER ERROR:", err.response?.data || err.message);
    throw new Error("Transfer failed");
  }
};