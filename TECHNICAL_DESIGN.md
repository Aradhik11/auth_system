# Technical Design Document - Wallet System

## Overview
A NodeJS API system for user account management and fund transfers with MongoDB storage and KnexJS ORM.

## Architecture

### Database Schema
- **Users Collection**: `{ _id, email, password, createdAt }`
- **Wallets Collection**: `{ _id, userId, balance, createdAt, updatedAt }`
- **Transactions Collection**: `{ _id, fromUserId, toUserId, amount, type, status, createdAt }`

### API Endpoints
- `POST /auth/register` - Create user account
- `POST /auth/login` - User authentication
- `POST /wallet/fund` - Add funds to wallet
- `POST /wallet/transfer` - Transfer funds between users
- `POST /wallet/withdraw` - Withdraw funds
- `GET /wallet/balance` - Get current balance

### Security
- JWT token-based authentication
- Password hashing with bcrypt
- Input validation with Joi
- Transaction atomicity for fund transfers

### Transaction Flow
1. **Fund Account**: Credit user wallet, create transaction record
2. **Transfer**: Debit sender, credit receiver atomically
3. **Withdraw**: Debit user wallet with balance validation

### Error Handling
- Insufficient funds validation
- User existence checks
- Transaction rollback on failures