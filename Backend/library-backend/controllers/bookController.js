const connection = require('../config/database');

// Get all books
const getBooks = async (req, res) => {
  try {
    const [books] = await connection.promise().query(`
      SELECT * FROM books ORDER BY created_at DESC
    `);
    res.json(books);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single book
const getBookById = async (req, res) => {
  try {
    const [books] = await connection.promise().query(
      'SELECT * FROM books WHERE id = ?',
      [req.params.id]
    );

    if (books.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(books[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add new book
const addBook = async (req, res) => {
  const { title, author, isbn, category, published_year, total_copies } = req.body;

  try {
    // Check if book already exists
    const [existingBooks] = await connection.promise().query(
      'SELECT id FROM books WHERE isbn = ?',
      [isbn]
    );

    if (existingBooks.length > 0) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const [result] = await connection.promise().query(
      `INSERT INTO books (title, author, isbn, category, published_year, total_copies, available_copies) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, author, isbn, category, published_year, total_copies, total_copies]
    );

    if (result.affectedRows === 1) {
      const [newBook] = await connection.promise().query(
        'SELECT * FROM books WHERE id = ?',
        [result.insertId]
      );
      res.status(201).json({ message: 'Book added successfully', book: newBook[0] });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update book
const updateBook = async (req, res) => {
  const { title, author, category, published_year, total_copies } = req.body;

  try {
    const [result] = await connection.promise().query(
      `UPDATE books 
       SET title = ?, author = ?, category = ?, published_year = ?, total_copies = ?
       WHERE id = ?`,
      [title, author, category, published_year, total_copies, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ message: 'Book updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete book
const deleteBook = async (req, res) => {
  try {
    const [result] = await connection.promise().query(
      'DELETE FROM books WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getBooks, getBookById, addBook, updateBook, deleteBook };