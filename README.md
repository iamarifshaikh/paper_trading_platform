# Paper Trading Platform API

A production-grade, highly-scalable backend API for a **Paper Trading Stock Market Platform**, built with **Node.js, Express.js, PostgreSQL**, and **Prisma ORM** following **Clean Architecture** principles.

---

## Architecture Decisions

This application is designed using **Clean Architecture** to enforce separation of concerns, testability, loose coupling, and maintainability.

### The Clean Layers:
1. **Domain Layer (`domain/`)**:
   - Contains pure business logic, entities, value objects, and repository ports (interfaces).
   - Has zero dependencies on HTTP frameworks (Express), databases (Prisma/SQL), or external APIs.
   - Example: [User](file:///d:/paper_trading_platform/src/modules/auth/domain/User.js), [Wallet](file:///d:/paper_trading_platform/src/modules/wallet/domain/Wallet.js), [Holding](file:///d:/paper_trading_platform/src/modules/trading/domain/Holding.js).
2. **Application Layer (`application/`)**:
   - Orchestrates the use cases of the application.
   - Depends only on the Domain interfaces and is decoupled from database and delivery details.
   - Example: [RegisterUser](file:///d:/paper_trading_platform/src/modules/auth/application/RegisterUser.js), [BuyStock](file:///d:/paper_trading_platform/src/modules/trading/application/BuyStock.js).
3. **Infrastructure Layer (`infrastructure/`)**:
   - Concrete implementations of repositories (Prisma / DB adapters), token/cryptographic helpers, and stock price providers.
   - Example: [PrismaUserRepository](file:///d:/paper_trading_platform/src/modules/auth/infrastructure/PrismaUserRepository.js), [MockStockProvider](file:///d:/paper_trading_platform/src/modules/stocks/infrastructure/MockStockProvider.js).
4. **Interface / Delivery Layer (`interfaces/`)**:
   - Express controllers, routing definitions, request validators (Zod), and HTTP middlewares.
   - Example: [AuthController](file:///d:/paper_trading_platform/src/modules/auth/interfaces/AuthController.js).

---

## Database Schema Explanation

We use PostgreSQL for transaction-safe relational database management, managed via Prisma ORM.

### Entities:
- **User**: Core user records with hashed passwords and basic profile information.
- **Wallet**: A one-to-one relation with `User` storing virtual cash balance (precision: 15, scale: 4 for high financial fidelity).
- **Transaction**: Tracks credits and debits to user wallets (actions: `CREDIT`, `DEBIT`, `BUY`, `SELL`).
- **Trade**: Historical audit trail of all buy and sell execution records.
- **Holding**: Tracks the total quantity of shares owned per stock symbol and the running **Average Buy Price** (weighted average method).

---

## Environment Setup & Local Installation

### Prerequisites:
- **Node.js**: >= v18.0.0
- **PostgreSQL**: Local or remote instance running on port 5432

### Steps to Run Locally:

1. **Clone/Move to the Project Directory:**
   ```bash
   cd d:/paper_trading_platform
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file (copied from `.env.example`):
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL` with your PostgreSQL database credentials:
   ```env
   DATABASE_URL="postgresql://postgres:admin@localhost:5432/paper_trading?schema=public"
   JWT_SECRET="your-super-secret-jwt-key"
   PORT=5000
   ```

4. **Run Database Migrations:**
   Synchronize your database with the Prisma schema and run migrations:
   ```bash
   npm run prisma:migrate
   ```

5. **Generate Prisma Client:**
   Ensure the Prisma client is compiled:
   ```bash
   npm run prisma:generate
   ```

6. **Seed Database with Test User:**
   Add a test user (`test@example.com` / `password123`) starting with ₹10,00,000 balance:
   ```bash
   npm run db:seed
   ```

7. **Start the Server:**
   - **Development (Hot Reload):**
     ```bash
     npm run dev
     ```
   - **Production Mode:**
     ```bash
     npm start
     ```

---

## Run Verification Script

To verify all core API functions, endpoints, database transactions, input validations, and error conditions, execute our automated integration verification script:
```bash
node verify-api.js
```

---

## API Documentation

All request parameters and payloads are validated using Zod. Endpoints requiring credentials require the header: `Authorization: Bearer <JWT_TOKEN>`.

### Authentication Modules
- **`POST /api/auth/register`** (Public)
  Registers a new user and provisions a virtual wallet with ₹10,00,000.
  - Body: `{ "email": "user@example.com", "password": "password123", "firstName": "John", "lastName": "Doe" }`
- **`POST /api/auth/login`** (Public)
  Logs in a user and returns a JWT access token.
  - Body: `{ "email": "user@example.com", "password": "password123" }`
- **`GET /api/auth/profile`** (Protected)
  Retrieves profile information for the authenticated user.

### Virtual Wallet Modules
- **`GET /api/wallet`** (Protected)
  Retrieves the current virtual wallet balance.
- **`GET /api/wallet/transactions`** (Protected)
  Retrieves transaction history logs (e.g. credits, debits, stock purchases, sales).

### Stocks Module (Live Market Abstraction)
- **`GET /api/stocks`** (Protected)
  Lists all available stocks with live ticking prices.
- **`GET /api/stocks/:symbol`** (Protected)
  Retrieves stock details and price metrics for a given symbol (e.g., `RELIANCE`, `WIPRO`).
- **`GET /api/stocks/search?q=<query>`** (Protected)
  Searches for stocks matching the query string.

### Trading Engine & Portfolio
- **`POST /api/trades/buy`** (Protected)
  Executes a market buy order for a stock.
  - Body: `{ "symbol": "WIPRO", "quantity": 10 }`
  - *Rules:* Fails if wallet balance is insufficient. Executes within a database transaction.
- **`POST /api/trades/sell`** (Protected)
  Executes a market sell order for a stock.
  - Body: `{ "symbol": "WIPRO", "quantity": 5 }`
  - *Rules:* Fails if the user tries to sell more shares than they own. Executes within a database transaction.
- **`GET /api/portfolio`** (Protected)
  Retrieves the portfolio holdings showing Symbol, Quantity, Average Buy Price, Current Price, Current Value, and Profit/Loss (PnL) calculated dynamically based on ticking market prices.

---

## Engineering Features

- **Transaction Safety**: Stock buy and sell trades are executed within atomic database transaction sessions (`tx.$transaction`) ensuring holdings, wallet balances, historical trades, and ledger entries stay perfectly synchronized.
- **Centralized Error Handling**: Custom API exceptions format standard error envelopes. No raw stack traces leak to the client.
- **Request Validation**: Incoming request properties are parsed against strict schemas using Zod.
- **Security Middlewares**: Equipped with `helmet` for HTTP security headers and IP rate-limiting (`express-rate-limit`) to prevent abuse.
