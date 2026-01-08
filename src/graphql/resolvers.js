const User = require('../models/User');
const Book = require('../models/Book');
const BorrowingRecord = require('../models/BorrowingRecord');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { encrypt, decrypt } = require('../utils/encryption');

// Helper for auth check in resolvers
const checkAuth = (context) => {
    if (!context.user) {
        throw new Error('Unauthorized');
    }
    return context.user;
};

const checkAdmin = (context) => {
    const user = checkAuth(context);
    if (user.role !== 'Admin') {
        throw new Error('Forbidden: Admins only');
    }
};

const root = {
    // Public
    register: async ({ name, email, password, role }) => {
        let user = await User.findOne({ email });
        if (user) throw new Error('User already exists');
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ name, email, password: hashedPassword, role: role || 'Member' });
        await user.save();
        return 'User registered successfully';
    },

    login: async ({ email, password }) => {
        const user = await User.findOne({ email });
        if (!user) throw new Error('Invalid Credentials');

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new Error('Invalid Credentials');

        const payload = { user: { id: user.id, role: user.role } };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
        return { token: encrypt(token) };
    },

    getBooks: async ({ page = 1, limit = 10, genre, author }) => {
        const query = {};
        if (genre) query.genre = genre;
        if (author) query.author = author;
        return await Book.find(query).limit(limit).skip((page - 1) * limit);
    },

    // Protected (Admin)
    addBook: async (args, context) => {
        checkAdmin(context);
        const book = new Book(args);
        return await book.save();
    },

    updateBook: async ({ id, ...updates }, context) => {
        checkAdmin(context);
        return await Book.findByIdAndUpdate(id, { $set: updates }, { new: true });
    },

    deleteBook: async ({ id }, context) => {
        checkAdmin(context);
        await Book.findByIdAndDelete(id);
        return 'Book removed';
    },

    // Protected (Member)
    borrowBook: async ({ bookId }, context) => {
        const user = checkAuth(context);
        const book = await Book.findById(bookId);
        if (!book) throw new Error('Book not found');
        if (book.copies < 1) throw new Error('Book not available');

        const record = new BorrowingRecord({ user: user.id, book: bookId });
        await record.save();

        book.copies -= 1;
        await book.save();

        return { ...record._doc, id: record.id, borrowDate: record.borrowDate.toISOString() };
    },

    returnBook: async ({ bookId }, context) => {
        const user = checkAuth(context);
        const record = await BorrowingRecord.findOne({ user: user.id, book: bookId, status: 'Borrowed' });
        if (!record) throw new Error('No active borrowing record found');

        record.returnDate = Date.now();
        record.status = 'Returned';
        await record.save();

        const book = await Book.findById(bookId);
        book.copies += 1;
        await book.save();

        return 'Book returned successfully';
    },

    getBorrowHistory: async (args, context) => {
        const user = checkAuth(context);
        const records = await BorrowingRecord.find({ user: user.id }).populate('book').sort({ borrowDate: -1 });
        return records.map(r => ({
            id: r.id,
            borrowDate: r.borrowDate.toISOString(),
            returnDate: r.returnDate ? r.returnDate.toISOString() : null,
            status: r.status,
            book: r.book
        }));
    },

    // Reports (Admin)
    getMostBorrowedBooks: async (args, context) => {
        checkAdmin(context); // Reuse logic if possible, or simple check
        // Same aggregation logic
        const report = await BorrowingRecord.aggregate([
            { $group: { _id: '$book', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
            { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'bookDetails' } },
            { $unwind: '$bookDetails' },
            { $project: { title: '$bookDetails.title', author: '$bookDetails.author', count: 1 } }
        ]);
        return report;
    },

    getActiveMembers: async (args, context) => {
        checkAdmin(context);
        const report = await BorrowingRecord.aggregate([
            { $group: { _id: '$user', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'userDetails' } },
            { $unwind: '$userDetails' },
            { $project: { name: '$userDetails.name', email: '$userDetails.email', role: '$userDetails.role', count: 1 } }
        ]);
        return report;
    },

    getBookAvailability: async (args, context) => {
        checkAdmin(context);
        const availability = await Book.aggregate([
            { $group: { _id: null, totalAvailableCopies: { $sum: '$copies' }, totalTitles: { $sum: 1 } } }
        ]);
        const borrowedCount = await BorrowingRecord.countDocuments({ status: 'Borrowed' });
        
        return {
            totalTitles: availability[0]?.totalTitles || 0,
            totalAvailableCopies: availability[0]?.totalAvailableCopies || 0,
            currentlyBorrowedCopies: borrowedCount,
            totalOwnedCopies: (availability[0]?.totalAvailableCopies || 0) + borrowedCount
        };
    }
};

module.exports = root;
