const BorrowingRecord = require('../models/BorrowingRecord');
const Book = require('../models/Book');
const User = require('../models/User');

// @route   GET /api/reports/most-borrowed
// @desc    Get most borrowed books
// @access  Public (or Admin? "Generate a report")
exports.getMostBorrowedBooks = async (req, res) => {
  try {
    const report = await BorrowingRecord.aggregate([
      {
        $group: {
          _id: '$book',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'bookDetails'
        }
      },
      { $unwind: '$bookDetails' },
      {
        $project: {
            title: '$bookDetails.title',
            author: '$bookDetails.author',
            count: 1
        }
      }
    ]);
    res.json(report);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/reports/active-members
// @desc    Get most active members
// @access  Public
exports.getActiveMembers = async (req, res) => {
  try {
    const report = await BorrowingRecord.aggregate([
      {
        $group: {
          _id: '$user',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' },
      {
        $project: {
            name: '$userDetails.name',
            email: '$userDetails.email',
            role: '$userDetails.role', // Should be Member usually
            count: 1
        }
      }
    ]);
    res.json(report);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/reports/book-availability
// @desc    Summary of book availability
// @access  Public
exports.getBookAvailability = async (req, res) => {
  try {
    // Total books = Count of all Book documents (assumes each doc is a title, 'copies' is stock)
    // Borrowed books = Count of BorrowingRecords where status = 'Borrowed'
    // Available books = Sum of 'copies' field in Books collection 
    // OR Total Stock - Borrowed? 
    // 'copies' in Book model represents CURRENT available copies. 
    // So 'Available' is sum of all 'copies'.
    // 'Borrowed' is count of active borrowing records.
    // 'Total Owned' would be Available + Borrowed.

    const availability = await Book.aggregate([
        {
            $group: {
                _id: null,
                totalAvailableCopies: { $sum: '$copies' },
                totalTitles: { $sum: 1 }
            }
        }
    ]);

    const borrowedCount = await BorrowingRecord.countDocuments({ status: 'Borrowed' });

    const stats = {
        totalTitles: availability[0]?.totalTitles || 0,
        totalAvailableCopies: availability[0]?.totalAvailableCopies || 0,
        currentlyBorrowedCopies: borrowedCount,
        totalOwnedCopies: (availability[0]?.totalAvailableCopies || 0) + borrowedCount
    };

    res.json(stats);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
