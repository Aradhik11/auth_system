# Wallet System API

A NodeJS API for user authentication and wallet management with fund transfers.

## Features

- User registration and authentication
- JWT token-based security
- Wallet funding
- Fund transfers between users
- Fund withdrawals
- Transaction history tracking

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/wallet_system
JWT_SECRET=your_jwt_secret_key_here
```

3. Start MongoDB service

4. Run the application:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login

### Wallet Operations
- `POST /wallet/fund` - Add funds to wallet
- `POST /wallet/transfer` - Transfer funds to another user
- `POST /wallet/withdraw` - Withdraw funds
- `GET /wallet/balance` - Get current balance

## Testing

Run tests:
```bash
npm test
```

## Tech Stack

- NodeJS
- Express
- MongoDB
- Mongoose (instead of KnexJS for MongoDB compatibility)
- JWT for authentication
- Jest for testing