const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
  }

  type Book {
    id: ID!
    title: String!
    author: String!
    ISBN: String!
    publicationDate: String!
    genre: String!
    copies: Int!
  }

  type BorrowingRecord {
    id: ID!
    user: User!
    book: Book!
    borrowDate: String!
    returnDate: String
    status: String!
  }

  type BorrowHistory {
    id: ID!
    borrowDate: String!
    returnDate: String
    status: String!
    book: Book!
  }
  
  type Token {
    token: String!
  }

  type ReportBook {
    title: String
    author: String
    count: Int
  }

  type ReportMember {
    name: String
    email: String
    role: String
    count: Int
  }

  type BookAvailability {
    totalTitles: Int
    totalAvailableCopies: Int
    currentlyBorrowedCopies: Int
    totalOwnedCopies: Int
  }

  type Query {
    getBooks(page: Int, limit: Int, genre: String, author: String): [Book]
    getBorrowHistory: [BorrowHistory]
    getMostBorrowedBooks: [ReportBook]
    getActiveMembers: [ReportMember]
    getBookAvailability: BookAvailability
  }

  type Mutation {
    register(name: String!, email: String!, password: String!, role: String): String
    login(email: String!, password: String!): Token
    addBook(title: String!, author: String!, ISBN: String!, publicationDate: String!, genre: String!, copies: Int!): Book
    updateBook(id: ID!, title: String, author: String, ISBN: String, publicationDate: String, genre: String, copies: Int): Book
    deleteBook(id: ID!): String
    borrowBook(bookId: ID!): BorrowingRecord
    returnBook(bookId: ID!): String
  }
`);

module.exports = schema;
