# 🏦 KenBank - Digital Banking API

A secure, scalable digital banking REST API built with Node.js, Express, and MongoDB. KenBank handles customer onboarding, BVN verification, account creation, transaction processing, and email notifications — integrated with NIBSS for real Nigerian banking infrastructure.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Security](#security)
- [Email Notifications](#email-notifications)
- [Error Handling](#error-handling)

---

## ✨ Features

- 👤 Customer registration with BVN generation via NIBSS
- 🏦 Automatic account number creation
- 🔐 JWT-based authentication
- 🔒 Account lockout after 3 failed login attempts
- 💳 Transaction PIN management
- 📧 Email notifications (welcome, OTP, transaction alerts)
- 💰 Transaction history with balance snapshots
- 🛡️ Global error handling middleware
- 🌐 DNS-resilient MongoDB connection

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (ES Modules) |
| Framework | Express.js |
| Database | MongoDB Atlas + Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Hashing | bcryptjs |
| Email | Nodemailer + Gmail SMTP |
| Banking Integration | NIBSS API |
| Environment | dotenvx |

---

## 📁 Project Structure

```
bankingApp/
├── controllers/
│   └── customerController.js     # Register, login, profile, PIN
├── middleware/
│   ├── auth.js                   # JWT authentication
│   └── error_handler.js          # Global error handler
├── models/
│   ├── customer.js               # Customer schema
│   ├── Account.js                # Bank account schema
│   ├── Bvn.js                    # BVN schema
│   └── transaction.js            # Transaction schema
├── NibssAdapter/
│   └── nibssServices.js          # NIBSS BVN & account creation
├── routes/
│   ├── index.js                  # Route aggregator
│   ├── auth.routes.js            # Auth routes
│   └── customer.routes.js        # Customer routes
├── utilities/
│   ├── mailer.js                 # Email templates & transporter
│   └── token_gen.js              # JWT token generator
├── env.js                        # dotenv loader (ES Module safe)
├── fix-dns.js                    # Google DNS resolver
├── server.js                     # App entry point
├── .env                          # Environment variables (never commit)
├── .gitignore
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account
- Gmail account with App Password enabled
- NIBSS API credentials

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/bankingApp.git

# Navigate into the project
cd bankingApp

# Install dependencies
npm install
```

### Setup Environment Variables

Create a `.env` file in the root directory:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/kenBank?appName=Cluster0
JWT_SECRET=your_jwt_secret_here
NIBSS_API_KEY=your_nibss_api_key
NIBSS_API_SECRET=your_nibss_api_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM="KenBank <your_gmail@gmail.com>"
NODE_ENV=development
```

### Run the App

```bash
# Development
npm run dev

# Production
npm start
```

Server runs on `http://localhost:3000`

---

## 🔑 Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `NIBSS_API_KEY` | NIBSS API key for BVN/account services |
| `NIBSS_API_SECRET` | NIBSS API secret |
| `EMAIL_HOST` | SMTP host (smtp.gmail.com) |
| `EMAIL_PORT` | SMTP port (587) |
| `EMAIL_USER` | Gmail address |
| `EMAIL_PASS` | Gmail App Password (16 characters) |
| `EMAIL_FROM` | Sender name and email |
| `NODE_ENV` | `development` or `production` |

---

## 📡 API Endpoints

### Auth Routes — `/api/auth`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new customer | ❌ |
| POST | `/api/auth/login` | Login and get token | ❌ |

#### Register Request Body
```json
{
  "firstName": "Kenneth",
  "lastName": "Obiopara",
  "email": "kenneth@example.com",
  "phone": "08012345678",
  "password": "SecurePass123!",
  "dob": "1995-05-15"
}
```

#### Register Response
```json
{
  "status": "success",
  "message": "User created successfully",
  "data": {
    "bvn": "12345678901",
    "accountNumber": "2820000001"
  }
}
```

#### Login Request Body
```json
{
  "email": "kenneth@example.com",
  "password": "SecurePass123!"
}
```

#### Login Response
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Customer Routes — `/api/users`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/profile` | Get customer profile | ✅ |
| POST | `/api/users/set-pin` | Set transaction PIN | ✅ |

#### Set PIN Request Body
```json
{
  "pin": "1234"
}
```

#### Authorization Header
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Security

- Passwords hashed with **bcryptjs** (salt rounds: 10)
- Transaction PINs hashed with **bcryptjs**
- JWT tokens for stateless authentication
- Account **locked after 3 failed login attempts**
- `.env` file excluded from version control
- Sensitive data never returned in API responses

---

## 📧 Email Notifications

KenBank sends automated emails for:

| Trigger | Email Type |
|---------|-----------|
| Successful registration | Welcome email with account number |
| Email verification | OTP code (expires in 10 minutes) |
| Every transaction | Debit/credit alert with balance snapshot |

---

## ⚠️ Error Handling

All errors return a consistent response format:

```json
{
  "status": "error",
  "message": "Description of the error"
}
```

| Status Code | Meaning |
|-------------|---------|
| 400 | Bad request / validation error |
| 401 | Unauthorized / invalid token |
| 403 | Forbidden / account locked |
| 404 | Route not found |
| 500 | Internal server error |

---

## 📄 License

This project is private and proprietary to KenBank.

---

> Built with ❤️ by Kenneth Obiopara
