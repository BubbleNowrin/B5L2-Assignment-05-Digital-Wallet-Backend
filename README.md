# Secure Payment Gateway API

A robust and scalable payment processing system built with Node.js, Express, TypeScript, and MongoDB. This API provides secure transaction management with role-based access control for financial operations.

## 🌟 Core Features

### Security & Authentication
- **JWT-based secure authentication** with token management
- **Multi-role authorization** (Customer, Merchant, Administrator)
- **Advanced password encryption** using bcrypt
- **Merchant verification system** (requires admin approval)

### Payment Processing
- **Automatic account creation** during user/merchant registration
- **Starting balance**: ৳50 for all new customers and merchants
- **Account suspension system** (admin-controlled)
- **Balance verification** for all financial operations

### Transaction Management
- **Multiple operation types**: deposit, withdrawal, transfer, merchant-payment, merchant-collection
- **Fee structure**: 1% for transfers, 0.5% commission for merchant operations
- **Comprehensive transaction logging** with detailed tracking
- **Status management**: pending, successful, failed, refunded

### User Roles & Capabilities

#### 💳 **Customer**
- Account registration and login
- Add funds to account
- Withdraw funds from account
- Transfer money to other customers
- View transaction records
- Check account balance

#### 🏪 **Merchant**
- Account registration and login (requires admin verification)
- Payment processing: Add funds to customer accounts
- Collection processing: Withdraw funds from customer accounts
- View commission earnings
- Access transaction history

#### 👑 **Administrator**
- Monitor all customers, merchants, accounts, and transactions
- Suspend/reactivate customer accounts
- Approve/suspend merchant accounts
- View system analytics
- Manage user account status

## 📋 Account Management FAQ

### How are accounts created?
**Accounts are automatically generated during customer/merchant registration.** When a customer or merchant registers, the system automatically:
1. Creates a new customer/merchant profile
2. Generates an account with initial balance of ৳50
3. Links the account to the customer/merchant profile

### What happens during registration?
1. **Customer/Merchant Registration**:
   - Validates email, password, name, phone
   - Checks for existing users with same email/phone
   - Creates customer/merchant profile
   - **Automatically creates account** with ৳50 initial balance
   - Returns JWT token for authentication

2. **Merchant-Specific Process**:
   - Merchants are created with `isApproved: false`
   - Must be approved by admin before they can login
   - Still get account created during registration

### Will customers and merchants get accounts?
**Yes, both customers and merchants get accounts automatically created during registration.**

### What initial balance will customers/merchants have?
**All new customers and merchants start with ৳50 initial balance.**

### Can customers deactivate accounts?
**No, customers cannot deactivate their own accounts.** Only administrators can suspend/reactivate accounts through the admin interface.

### What happens when an account is suspended?
When an account is suspended:
- ❌ **Cannot perform any financial operations** (add funds, withdraw, transfer money)
- ❌ **Cannot receive money** from other customers
- ❌ **Cannot be used for merchant payment/collection** operations
- ✅ **Can still view account balance and transaction history**
- ✅ **Can still login to the system**

### Can suspended accounts perform any operation?
**No, suspended accounts cannot perform any financial operations:**
- Cannot add funds
- Cannot withdraw funds
- Cannot transfer money
- Cannot receive money
- Cannot be used for merchant payment/collection

**However, suspended accounts can:**
- View balance (read-only)
- View transaction history (read-only)
- Login to the system

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: Zod
- **Security**: Helmet, CORS, Rate Limiting

## 🏗️ Architecture

### Project Structure
```
src/
├── app.ts                 # Express application setup
├── server.ts              # Server initialization and management
├── config/
│   └── database.ts        # MongoDB connection configuration
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.validation.ts
│   │   └── auth.interface.ts
│   ├── user/
│   │   ├── user.controller.ts
│   │   ├── user.service.ts
│   │   ├── user.routes.ts
│   │   ├── user.validation.ts
│   │   ├── user.model.ts
│   │   └── user.interface.ts
│   ├── wallet/
│   │   ├── wallet.controller.ts
│   │   ├── wallet.service.ts
│   │   ├── wallet.routes.ts
│   │   ├── wallet.validation.ts
│   │   ├── wallet.model.ts
│   │   └── wallet.interface.ts
│   └── transaction/
│       ├── transaction.controller.ts
│       ├── transaction.service.ts
│       ├── transaction.routes.ts
│       ├── transaction.validation.ts
│       ├── transaction.model.ts
│       └── transaction.interface.ts
├── middlewares/
│   ├── auth.middleware.ts
│   ├── validation.middleware.ts
│   └── error.middleware.ts
├── types/
│   └── common.interface.ts
└── utils/
    └── jwt.ts
```

### Key Design Patterns
- **Service Layer**: Business logic separated from controllers
- **Validation Layer**: Zod schemas for request validation
- **Interface-Driven**: Module-specific TypeScript interfaces
- **Role-Based Access**: Middleware for authorization
- **Error Handling**: Centralized error management

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd secure-payment-gateway-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Setup**
```bash
cp env.example .env
```
Edit `.env` file:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/payment-gateway
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```

4. **Create Admin User**
```bash
npm run create-admin
```

5. **Start Development Server**
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new customer/merchant
- `POST /api/v1/auth/login` - Login customer/merchant

### Customer Account Operations
- `GET /api/v1/wallets/me` - Get customer's account
- `POST /api/v1/wallets/add-money` - Add funds to account
- `POST /api/v1/wallets/withdraw` - Withdraw funds from account
- `POST /api/v1/wallets/send-money` - Transfer money to another customer

### Merchant Operations
- `POST /api/v1/wallets/cash-in` - Add funds to customer account
- `POST /api/v1/wallets/cash-out` - Withdraw funds from customer account

### Transactions
- `GET /api/v1/transactions/my` - Get customer's transaction history
- `GET /api/v1/transactions/commissions` - Get merchant's commission history

### Admin Operations
- `GET /api/v1/users/all` - Get all customers
- `GET /api/v1/users/agents` - Get all merchants
- `PATCH /api/v1/users/toggle-user-status` - Suspend/reactivate customer
- `PATCH /api/v1/users/toggle-agent-approval` - Approve/suspend merchant
- `GET /api/v1/users/stats` - Get customer statistics
- `GET /api/v1/wallets/all` - Get all accounts
- `PATCH /api/v1/wallets/toggle-block` - Suspend/reactivate account
- `GET /api/v1/transactions/all` - Get all transactions
- `GET /api/v1/transactions/stats` - Get transaction statistics

## 🔐 Security Features

### Authentication
- JWT-based authentication
- Password hashing with bcrypt
- Token expiration handling
- Secure token storage

### Authorization
- Role-based access control
- Route protection middleware
- Merchant approval system
- Admin-only operations

### Data Protection
- Input validation with Zod
- SQL injection prevention (MongoDB)
- XSS protection with Helmet
- Rate limiting
- CORS configuration

## 💰 Business Logic

### Transaction Fees
- **Transfer**: 1% of amount
- **Merchant Payment/Collection**: 0.5% commission for merchants
- **Deposit/Withdraw**: No fees

### Balance Validation
- Cannot perform transactions with insufficient balance
- Cannot send money to yourself
- Cannot perform operations on suspended accounts
- Fee calculation included in balance checks

### Merchant Commission
- Merchants earn 0.5% commission on payment/collection operations
- Commission is tracked in transaction history
- Merchants can view their commission earnings

## 🧪 Testing

### Postman Collection
Import the provided Postman collection for testing all endpoints.

### Manual Testing
1. Register a customer: `POST /api/v1/auth/register`
2. Login: `POST /api/v1/auth/login`
3. Use the returned token in Authorization header: `Bearer <token>`
4. Test account operations and transactions

## 📊 Database Schema

### User Model
```typescript
{
  email: string (unique),
  password: string (hashed),
  name: string,
  phone: string (unique),
  role: "user" | "agent" | "admin",
  isActive: boolean,
  isApproved: boolean (for merchants),
  createdAt: Date,
  updatedAt: Date
}
```

### Wallet Model
```typescript
{
  userId: ObjectId (ref: User),
  balance: number (min: 0),
  isBlocked: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Transaction Model
```typescript
{
  type: "deposit" | "withdraw" | "transfer" | "cash-in" | "cash-out",
  amount: number,
  fee: number,
  commission: number,
  fromWalletId: ObjectId (ref: Wallet),
  toWalletId: ObjectId (ref: Wallet),
  fromUserId: ObjectId (ref: User),
  toUserId: ObjectId (ref: User),
  initiatedBy: ObjectId (ref: User),
  status: "pending" | "completed" | "failed" | "reversed",
  description: string,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
- `NODE_ENV`: production
- `PORT`: Server port
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `JWT_EXPIRES_IN`: Token expiration time

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the API documentation
- Review the Postman collection
- Test with the provided endpoints
- Check server logs for errors

---

**Secure Payment Gateway API** - A comprehensive and secure payment processing system 🚀 