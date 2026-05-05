// utilities/mailer.js
import nodemailer from "nodemailer";

// ─── Transporter ───────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for port 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Verify transporter connection ─────────────────────────
transporter.verify((error) => {
  if (error) {
    console.error("Mail transporter error:", error.message);
  } else {
    console.log("Mail server is ready");
  }
});


// ─── 1. Welcome Email ──────────────────────────────────────
export const sendWelcomeEmail = async ({ email, firstName, accountNumber }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Welcome to KenBank 🎉",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #1a73e8;">Welcome to KenBank, ${firstName}!</h2>
        <p>Your account has been created successfully.</p>
        <div style="background: #f4f4f4; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; font-size: 14px; color: #555;">Your Account Number</p>
          <h1 style="margin: 8px 0; color: #1a73e8; letter-spacing: 2px;">${accountNumber}</h1>
        </div>
        <p>You can now log in and start banking.</p>
        <p style="color: #999; font-size: 12px;">If you did not create this account, please contact support immediately.</p>
      </div>
    `,
  });
};


// ─── 2. OTP / Email Verification ───────────────────────────
export const sendOTPEmail = async ({ email, firstName, otp }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "Your KenBank Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #1a73e8;">Email Verification</h2>
        <p>Hi ${firstName}, use the code below to verify your email address.</p>
        <div style="background: #f4f4f4; padding: 24px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <h1 style="margin: 0; font-size: 48px; letter-spacing: 8px; color: #1a73e8;">${otp}</h1>
        </div>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p style="color: #999; font-size: 12px;">If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
};


// ─── 3. Transaction Alert ───────────────────────────────────
export const sendTransactionAlert = async ({
  email,
  firstName,
  type,       // "credit" or "debit"
  amount,
  balanceBefore,
  balanceAfter,
  narration,
  reference,
  date,
}) => {
  const isCredit = type === "credit";
  const color = isCredit ? "#27ae60" : "#e74c3c";
  const label = isCredit ? "Money Received" : "Money Sent";
  const sign = isCredit ? "+" : "-";

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `KenBank Alert: ${label} - ₦${amount.toLocaleString()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: ${color};">${label}</h2>
        <p>Hi ${firstName}, here is your transaction summary:</p>
        <div style="background: #f4f4f4; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #555;">Amount</td>
              <td style="padding: 8px 0; font-weight: bold; color: ${color}; text-align: right;">
                ${sign}₦${amount.toLocaleString()}
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #555;">Narration</td>
              <td style="padding: 8px 0; text-align: right;">${narration}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #555;">Balance Before</td>
              <td style="padding: 8px 0; text-align: right;">₦${balanceBefore.toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #555;">Balance After</td>
              <td style="padding: 8px 0; font-weight: bold; text-align: right;">₦${balanceAfter.toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #555;">Reference</td>
              <td style="padding: 8px 0; font-size: 12px; text-align: right; color: #999;">${reference}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #555;">Date</td>
              <td style="padding: 8px 0; text-align: right;">${new Date(date).toLocaleString()}</td>
            </tr>
          </table>
        </div>
        <p style="color: #999; font-size: 12px;">
          If you did not authorize this transaction, contact support immediately.
        </p>
      </div>
    `,
  });
};
