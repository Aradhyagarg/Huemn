const express = require('express');
const router = express.Router();
const { getMostBorrowedBooks, getActiveMembers, getBookAvailability } = require('../controllers/reportController');

// Access Control: Reports might be Admin only or Public? 
// Requirement says "Reports and Aggregations... Generate a report". 
// Doesn't strictly restrict, but Admin usually. 
// "List Books: All users can view..."
// Let's make reports public for simplicity or Admin specific?
// Prompt says "Admins can perform all operations, while Members have restricted access."
// Reporting sounds like an Admin feature. I'll stick to Admin or Authenticated.
// However, for ease of testing "Generate a report", I'll leave them open or just Authenticated.
// Let's protect them with Auth at least, maybe Admin?
// I'll make them public for now as per "List Books" logic (readonly), or safe side Admin.
// Let's go with Admin for Reports.
const { auth, checkRole } = require('../middleware/authMiddleware');

router.get('/most-borrowed', auth, checkRole(['Admin']), getMostBorrowedBooks);
router.get('/active-members', auth, checkRole(['Admin']), getActiveMembers);
router.get('/book-availability', auth, checkRole(['Admin']), getBookAvailability);

module.exports = router;
