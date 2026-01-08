# Nalanda Library Management System

Backend system for the Nalanda Library, built with Node.js, Express, MongoDB, and GraphQL.

## Features
- **User Management**: Register, Login (JWT Encrypted)
- **Book Management**: CRUD operations (Admin only)
- **Borrowing System**: Borrow, Return, History (Members)
- **Reports**: Aggregation reports for most borrowed books, active members, etc.
- **APIs**: RESTful API and GraphQL API
- **Auth**: Role-based access control (Admin/Member)

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```
   *Note: `mongodb-memory-server` is included for testing if local MongoDB is not available.*

2. **Environment Variables**
   Create a `.env` file (see `.env.example` or use provided configuration):
   ```
   PORT=5001
   MONGO_URI=mongodb://localhost:27017/nalanda
   JWT_SECRET=your_secret_key
   # Set to true to use in-memory DB
   USE_MEMORY_DB=true 
   ```

3. **Run Server**
   ```bash
   # Normal start
   node src/server.js
   
   # With In-Memory DB (if no local Mongo)
   USE_MEMORY_DB=true node src/server.js
   ```

## Verification
Run the automated test script to verify all endpoints:
```bash
node test_api.js
```

## API Documentation

### REST API
- `POST /api/users/register`: Register user
- `POST /api/users/login`: Login
- `GET /api/books`: List books
- `POST /api/books`: Add book (Admin)
- `POST /api/borrow`: Borrow book (Member)
- `POST /api/borrow/return`: Return book (Member)
- `GET /api/reports/book-availability`: Check stock

### GraphQL API
Endpoint: `/graphql`
Start the server and visit `/graphql` in your browser for the GraphiQL interface.

## Tech Stack
- Node.js & Express
- MongoDB & Mongoose
- GraphQL (express-graphql)
- JWT (encrypted)
