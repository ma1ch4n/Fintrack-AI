# FinTrack AI 🟢 
> A Premium Daily Expense-First Logger, Virtual Alkansya, and Utang Tracker built with the MERN Stack.

FinTrack AI is a full-stack personal finance management system designed for software developers' portfolios. It focuses on extreme speed of logging, casual gamified micro-savings (virtual jars), and a clean ledger for payables and receivables (utang tracking). The interface features a premium dark mode with neon green accents, styled after modern design systems.

---

## 🚀 Core Features

### 1. 🏠 Daily Expense Logger ("Lista ng Gastos")
*   **5-Second Logging**: Large keypad input and category quick buttons.
*   **Dynamic Limits**: Custom daily spending limits with automatic notification alerts when limits are breached.
*   **Grouped Logs**: Transactions grouped chronologically by Morning, Afternoon, and Evening.

### 2. 💰 Alkansya Jars (Piggy Bank)
*   **Auto Roundups**: Link a physical account (e.g. Cash, GCash) and automatically drop rounded-up spare change (to nearest ₱10) on every logged expense.
*   **Virtual Glass Jars**: Interactive shelf with progress fill indicators.
*   **Basag Alkansya**: Break the jar to withdraw all savings back into your linked spending account.

### 3. 💸 Utang Tracker (Debts & Receivables)
*   **Dual Ledgers**: Split tabs for **Babayaran Ko** (Payables) and **Padala sa Akin** (Receivables).
*   **Partial Settle**: Record partial payments that automatically deduct or refund spending accounts.
*   **Reminders**: One-click Taglish copy-paste template reminders to notify contacts via Messenger/SMS.

### 4. 🧭 Standalone Onboarding Wizard
*   A 5-step interactive onboarding process to select language theme (Taglish / English), set up physical cash accounts, daily limits, and initial jars or debts.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React + Vite** | Lightweight Single Page Application (SPA) |
| **Styling** | **Tailwind CSS + shadcn/ui** | Custom Dark Theme with Glowing Grids & Accent Rings |
| **Charts** | **Recharts** | Interactive vector spending trends and category pies |
| **Backend** | **Node.js + Express.js** | Modular MVC REST API Router |
| **Database** | **MongoDB Atlas + Mongoose** | Document-based ODM schema mapping |
| **Security** | **JWT + bcryptjs** | Signed cryptographical session authorization and hashed passwords |

---

## 📂 Folder Structure

```
FinTrackAI/
├── backend/
│   ├── config/             # DB connection hooks
│   ├── controllers/        # Express request controllers
│   ├── middleware/         # Session guard, global error wrappers
│   ├── models/             # Mongoose Schemas (User, Account, Transaction, PiggyJar, Debt)
│   ├── routes/             # Express Route definitions
│   ├── services/           # Service-level database queries & calculations
│   ├── utils/              # AppError helper, nodemailer wrappers
│   ├── server.js           # Server initializer
│   ├── app.js              # Express app setup
│   └── seedUser.js         # Script to populate database with demo logs
├── frontend/
│   ├── src/
│   │   ├── assets/         # Images, logo assets
│   │   ├── components/     # Layout, Sidebar, Navbar
│   │   ├── context/        # AuthSession Context API
│   │   ├── pages/          # Onboarding, Daily, PiggyBank, Utang, Dashboard
│   │   └── utils/          # Axios client interceptors
```

---

## ⚡ Getting Started

### Prerequisites
*   Node.js (v20+ recommended)
*   MongoDB Atlas cluster connection string

### 1. Backend Configuration
1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the `backend/` directory:
    ```ini
    PORT=5000
    NODE_ENV=development
    MONGO_URI=your_mongodb_atlas_connection_string
    JWT_SECRET=your_jwt_secret_hash
    JWT_EXPIRES_IN=7d
    ```
4.  Seed the database with a pre-registered demo user:
    ```bash
    node seedUser.js
    ```
5.  Start the backend server (runs in watch mode):
    ```bash
    npm start
    ```

### 2. Frontend Configuration
1.  Navigate to the frontend folder:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open `http://localhost:5173/` in your browser.

---

## 🔑 Demo Account Credentials

Use these seeded credentials to test the features immediately:
*   **Email**: `demo@fintrack.ai`
*   **Password**: `Password123!`

---

## 📈 API Reference Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register a new user profile |
| **POST** | `/api/auth/login` | Authenticate credentials and return JWT |
| **POST** | `/api/auth/onboarding` | Settle language preferences and starting wallets |
| **POST** | `/api/transactions/quick` | Settle standard expense log & auto-roundup |
| **GET** | `/api/daily-summary` | Fetch today's running expenses total & budget limit |
| **GET** | `/api/piggy` | Query active savings jars |
| **POST** | `/api/piggy/drop` | Settle manual coin transfer to savings jar |
| **POST** | `/api/piggy/break/:id` | Settle basag-alkansya, refunding money to physical wallets |
| **GET** | `/api/debts` | Query payable/receivable records |
| **POST** | `/api/debts/:id/payment` | Settle partial or full payment on active debt |
| **GET** | `/api/dashboard` | Fetch aggregated charts data and unpaid logs |

---

## 🤝 License
Designed and developed for portfolio showcase purposes. All rights reserved.
