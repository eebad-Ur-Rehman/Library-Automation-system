const connection = require('../config/database');

// Get all book requests for admin
const getBookRequests = async (req, res) => {
  try {
    console.log('📖 Fetching all book requests...');
    
    const [requests] = await connection.promise().query(`
      SELECT br.*, u.name as user_name, u.email as user_email 
      FROM book_requests br 
      JOIN users u ON br.user_id = u.id 
      ORDER BY br.created_at DESC
    `);
    
    console.log(`✅ Found ${requests.length} book requests`);
    res.json(requests);
  } catch (error) {
    console.error('❌ Error fetching book requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get my book requests for user
const getMyBookRequests = async (req, res) => {
  try {
    console.log('📖 Fetching my book requests for user:', req.user.id);
    
    const [requests] = await connection.promise().query(
      `SELECT * FROM book_requests 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    
    console.log(`✅ Found ${requests.length} requests for user`);
    res.json(requests);
  } catch (error) {
    console.error('❌ Error fetching my book requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create book request - USER BOOK ADD KAREGA YAHAN
const createBookRequest = async (req, res) => {
  const { title, author, isbn, category, published_year, description } = req.body;

  // Validation
  if (!title || !author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }

  console.log('📝 Creating book request:', { 
    user_id: req.user.id, 
    title, 
    author 
  });

  try {
    // Insert into book_requests table
    const [result] = await connection.promise().query(
      `INSERT INTO book_requests 
       (user_id, title, author, isbn, category, published_year, description) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, 
        title, 
        author, 
        isbn || null, 
        category || 'General', 
        published_year || new Date().getFullYear(), 
        description || ''
      ]
    );

    console.log('✅ Book request created with ID:', result.insertId);

    // Get the created request with user details
    const [newRequest] = await connection.promise().query(`
      SELECT br.*, u.name as user_name, u.email as user_email 
      FROM book_requests br 
      JOIN users u ON br.user_id = u.id 
      WHERE br.id = ?
    `, [result.insertId]);

    res.status(201).json({
      message: 'Book request submitted successfully! Wait for admin approval.',
      request: newRequest[0]
    });
  } catch (error) {
    console.error('❌ Error creating book request:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Book request with similar details already exists' });
    }
    
    res.status(500).json({ 
      message: 'Error submitting book request',
      error: error.message 
    });
  }
};

// Approve book request - ADMIN APPROVE KAREGA
const approveBookRequest = async (req, res) => {
  const { id } = req.params;

  console.log('✅ Approving book request:', id);

  try {
    // Start transaction for data consistency
    await connection.promise().query('START TRANSACTION');

    // Get the request details
    const [requests] = await connection.promise().query(
      'SELECT * FROM book_requests WHERE id = ? AND status = "pending"',
      [id]
    );

    if (requests.length === 0) {
      await connection.promise().query('ROLLBACK');
      return res.status(404).json({ message: 'Pending book request not found' });
    }

    const request = requests[0];
    console.log('📖 Request found:', request);

    // Generate unique ISBN if not provided
    const isbn = request.isbn || `REQ-${request.id}-${Date.now()}`;

    // Check if book already exists with same ISBN
    const [existingBooks] = await connection.promise().query(
      'SELECT id FROM books WHERE isbn = ?',
      [isbn]
    );

    if (existingBooks.length > 0) {
      await connection.promise().query('ROLLBACK');
      return res.status(400).json({ message: 'Book with this ISBN already exists in library' });
    }

    // Add book to main books table
    const [bookResult] = await connection.promise().query(
      `INSERT INTO books 
       (title, author, isbn, category, published_year, total_copies, available_copies, added_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        request.title, 
        request.author, 
        isbn, 
        request.category || 'General', 
        request.published_year || new Date().getFullYear(), 
        1, 
        1, 
        req.user.id  // Admin user ID who is approving
      ]
    );

    console.log('✅ Book added to library with ID:', bookResult.insertId);

    // Update request status to approved
    await connection.promise().query(
      'UPDATE book_requests SET status = "approved", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    // Commit transaction
    await connection.promise().query('COMMIT');

    console.log('✅ Book request approved successfully');

    res.json({
      message: 'Book request approved and added to library successfully!',
      bookId: bookResult.insertId,
      requestId: id
    });

  } catch (error) {
    // Rollback transaction in case of error
    await connection.promise().query('ROLLBACK');
    
    console.error('❌ Error approving book request:', error);
    
    // Specific error handling
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Book with similar details already exists in library' });
    }
    
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ message: 'Invalid user reference' });
    }

    res.status(500).json({ 
      message: 'Error approving book request',
      error: error.message,
      code: error.code
    });
  }
};

// Reject book request
const rejectBookRequest = async (req, res) => {
  const { id } = req.params;
  const { admin_notes } = req.body;

  console.log('❌ Rejecting book request:', id);

  try {
    const [requests] = await connection.promise().query(
      'SELECT * FROM book_requests WHERE id = ? AND status = "pending"',
      [id]
    );

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Pending book request not found' });
    }

    await connection.promise().query(
      'UPDATE book_requests SET status = "rejected", admin_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [admin_notes || 'Rejected by admin', id]
    );

    console.log('✅ Book request rejected');

    res.json({ 
      message: 'Book request rejected successfully!',
      requestId: id
    });
  } catch (error) {
    console.error('❌ Error rejecting book request:', error);
    res.status(500).json({ 
      message: 'Error rejecting book request',
      error: error.message 
    });
  }
};

// Get book request by ID
const getBookRequestById = async (req, res) => {
  const { id } = req.params;

  try {
    const [requests] = await connection.promise().query(`
      SELECT br.*, u.name as user_name, u.email as user_email 
      FROM book_requests br 
      JOIN users u ON br.user_id = u.id 
      WHERE br.id = ?
    `, [id]);

    if (requests.length === 0) {
      return res.status(404).json({ message: 'Book request not found' });
    }

    res.json(requests[0]);
  } catch (error) {
    console.error('❌ Error fetching book request:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getBookRequests,
  getMyBookRequests,
  createBookRequest,
  approveBookRequest,
  rejectBookRequest,
  getBookRequestById
};