const express = require('express');
const router = express.Router();
const { addBook, updateBook, deleteBook, getBooks } = require('../controllers/bookController');
const { auth, checkRole } = require('../middleware/authMiddleware');

router.get('/', getBooks);
router.post('/', auth, checkRole(['Admin']), addBook);
router.put('/:id', auth, checkRole(['Admin']), updateBook);
router.delete('/:id', auth, checkRole(['Admin']), deleteBook);

module.exports = router;
