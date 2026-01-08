const express = require('express');
const router = express.Router();
const { borrowBook, returnBook, getBorrowHistory } = require('../controllers/borrowController');
const { auth, checkRole } = require('../middleware/authMiddleware');

router.post('/', auth, checkRole(['Member']), borrowBook); // Using POST /api/borrow as base
// Ideally structure might be /borrow, /return, /history.
// But usually logical grouping is better. 
// Let's use specific paths if the base is /api/borrow
// POST /api/borrow/ (Borrow)
// POST /api/borrow/return (Return)
// GET /api/borrow/history (History)

router.post('/return', auth, checkRole(['Member']), returnBook);
router.get('/history', auth, checkRole(['Member']), getBorrowHistory);

module.exports = router;
