const BorrowingRecord = require('../models/BorrowingRecord');
const Book = require('../models/Book');

// @route   POST /api/borrow
// @desc    Borrow a book
// @access  Private (Member)
exports.borrowBook = async (req, res) => {
  const { bookId } = req.body;

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ msg: 'Book not found' });
    }

    if (book.copies < 1) {
      return res.status(400).json({ msg: 'Book not available' });
    }

    // Check if user already has this book borrowed and not returned? (Optional rule, but good practice)
    // For now, let's just allow borrowing.

    // Create record
    const record = new BorrowingRecord({
      user: req.user.id,
      book: bookId,
    });

    await record.save();

    // Decrease copies
    book.copies -= 1;
    await book.save();

    res.json(record);

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/return
// @desc    Return a book
// @access  Private (Member)
exports.returnBook = async (req, res) => {
  const { bookId } = req.body;

  try {
    // Find active borrowing record for this user and book
    const record = await BorrowingRecord.findOne({
      user: req.user.id,
      book: bookId,
      status: 'Borrowed'
    });

    if (!record) {
      return res.status(404).json({ msg: 'No active borrowing record found for this book' });
    }

    // Update record
    record.returnDate = Date.now();
    record.status = 'Returned';
    await record.save();

    // Increase copies
    const book = await Book.findById(bookId);
    if (book) {
      book.copies += 1;
      await book.save();
    }

    res.json({ msg: 'Book returned successfully' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/borrow/history
// @desc    Get borrowing history
// @access  Private (Member)
exports.getBorrowHistory = async (req, res) => {
  try {
    const history = await BorrowingRecord.find({ user: req.user.id })
      .populate('book', ['title', 'author'])
      .sort({ borrowDate: -1 });

    res.json(history);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
