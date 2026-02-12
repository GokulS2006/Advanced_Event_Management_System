// filepath: c:\Users\Gokul\OneDrive\Desktop\DBMS\Backend\server.js
require('dotenv').config();
console.log("Environment variables:", process.env); // Add this line
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// Create the connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Successfully connected to MySQL database');
        connection.release();
    } catch (error) {
        console.error('Error connecting to database:', error);
        process.exit(1);
    }
};

testConnection();

app.use(cors());
app.use(bodyParser.json());

// Authentication middleware
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) return res.status(401).json({ message: 'No token provided' });
        
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) return res.status(403).json({ message: 'Invalid token' });
            req.user = user;
            next();
        });
    } catch (error) {
        res.status(401).json({ message: 'Authentication failed' });
    }
};

// Remove duplicate endpoints and keep this version
app.put('/api/admin/auditoriums/:id/status', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        if (!['empty', 'filled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        // Update auditorium status
        const [result] = await pool.execute(
            'UPDATE auditoriums SET status = ? WHERE id = ?',
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Auditorium not found' });
        }

        // If status is changed to filled, update any pending bookings
        if (status === 'filled') {
            await pool.execute(
                `UPDATE bookings 
                 SET status = 'Rejected' 
                 WHERE auditorium_id = ? AND status = 'Pending'`,
                [id]
            );
        }

        res.json({ 
            message: 'Status updated successfully',
            status: status
        });
    } catch (error) {
        console.error('Error updating auditorium status:', error);
        res.status(500).json({ 
            message: 'Error updating auditorium status',
            error: error.message 
        });
    }
});

// Update the GET endpoint for admin auditoriums
app.get('/api/admin/auditoriums', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        const [auditoriums] = await pool.execute(`
            SELECT id, name, capacity, location, description, facilities, status 
            FROM auditoriums
            ORDER BY name ASC
        `);
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching auditoriums' });
    }
});

// Add this new endpoint
app.get('/api/bookings/status', async (req, res) => {
  try {
    const { query } = req.query;
    
    // First get user bookings
    const [bookings] = await pool.execute(`
      SELECT b.*, a.name as auditorium_name, a.status as auditorium_status
      FROM bookings b
      JOIN auditoriums a ON b.auditorium_id = a.id
      JOIN users u ON b.user_id = u.id
      WHERE u.email = ?
      ORDER BY b.event_date DESC`,
      [query]
    );

    // If no bookings found, get available auditoriums
    if (bookings.length === 0) {
      const [availableAuditoriums] = await pool.execute(`
        SELECT name, 'Available' as status 
        FROM auditoriums 
        WHERE status = 'empty'`
      );
      
      return res.json({
        message: 'No bookings found for this email',
        availableAuditoriums
      });
    }

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching booking status:', error);
    res.status(500).json({ 
      message: 'Error fetching booking status',
      error: error.message 
    });
  }
});
// Add/update these endpoints

// For admins - all auditoriums with status control
app.get('/api/admin/auditoriums', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        const [auditoriums] = await pool.execute(`
            SELECT id, name, capacity, location, description, facilities, status 
            FROM auditoriums
            ORDER BY name ASC
        `);
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching auditoriums' });
    }
});

// Update auditorium status
app.put('/api/admin/auditoriums/:id/status', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        if (!['empty', 'filled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status value' });
        }

        const [result] = await pool.execute(
            'UPDATE auditoriums SET status = ? WHERE id = ?',
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Auditorium not found' });
        }

        // If status is changed to filled, update any pending bookings
        if (status === 'filled') {
            await pool.execute(
                `UPDATE bookings 
                 SET status = 'Rejected' 
                 WHERE auditorium_id = ? AND status = 'Pending'`,
                [id]
            );
        }

        res.json({ 
            message: 'Status updated successfully',
            status: status
        });
    } catch (error) {
        console.error('Error updating auditorium status:', error);
        res.status(500).json({ 
            message: 'Error updating auditorium status',
            error: error.message 
        });
    }
});

// For users - only empty auditoriums
app.get('/api/user/auditoriums', authenticateToken, async (req, res) => {
    try {
        const [auditoriums] = await pool.execute(`
            SELECT id, name, capacity, location, description, facilities, status 
            FROM auditoriums 
            WHERE status = 'empty'
            ORDER BY name ASC
        `);
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching auditoriums' });
    }
});
// For users - only empty auditoriums
app.get('/api/user/auditoriums', authenticateToken, async (req, res) => {
    try {
        const [auditoriums] = await pool.execute(`
            SELECT id, name, capacity, location, description, facilities, status 
            FROM auditoriums 
            WHERE status = 'empty'
            ORDER BY name ASC
        `);
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching auditoriums' });
    }
});

// For admins - all auditoriums with status control
app.get('/api/admin/auditoriums', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        const [auditoriums] = await pool.execute('SELECT * FROM auditoriums');
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching auditoriums' });
    }
});
// Get available auditoriums
// Add this endpoint for available auditoriums
app.get('/api/auditoriums/available', async (req, res) => {
  try {
    const [auditoriums] = await pool.execute(`
      SELECT id, name, capacity, location, description, facilities, status 
      FROM auditoriums 
      WHERE status = 'empty'
      ORDER BY name ASC
    `);

    if (!auditoriums) {
      return res.status(404).json({ message: 'No auditoriums found' });
    }

    res.json(auditoriums);
  } catch (error) {
    console.error('Error fetching available auditoriums:', error);
    res.status(500).json({ 
      message: 'Error fetching available auditoriums',
      error: error.message 
    });
  }
});

// Add this endpoint for booking
app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { auditorium, date, startTime, endTime, purpose, userName, userEmail } = req.body;

    // Check if auditorium exists and is available
    const [auditoriumCheck] = await pool.execute(
      'SELECT status FROM auditoriums WHERE id = ?',
      [auditorium]
    );

    if (!auditoriumCheck.length || auditoriumCheck[0].status !== 'empty') {
      return res.status(400).json({ message: 'Auditorium is not available' });
    }

    // Create booking
    const [result] = await pool.execute(
      `INSERT INTO bookings (
        user_id, auditorium_id, event_date, start_time, 
        end_time, purpose, user_name, user_email, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [req.user.id, auditorium, date, startTime, endTime, purpose, userName, userEmail]
    );

    // Update auditorium status
    await pool.execute(
      'UPDATE auditoriums SET status = ? WHERE id = ?',
      ['filled', auditorium]
    );

    res.status(201).json({ 
      message: 'Booking created successfully',
      bookingId: result.insertId
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ 
      message: 'Error creating booking',
      error: error.message 
    });
  }
});
// Signup endpoint
// filepath: c:\Users\Gokul\OneDrive\Desktop\DBMS\Backend\server.js
// Modify the signup endpoint to include role
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        
        // Validate input
        if (!name || !email || !password || !role) {
            return res.status(400).json({ 
                message: 'All fields are required' 
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                message: 'Invalid email format' 
            });
        }

        // Validate role
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ 
                message: 'Invalid role specified' 
            });
        }

        // Check if user already exists
        const [existingUser] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [email.toLowerCase()]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ 
                message: 'Email already registered' 
            });
        }

        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.execute(
            'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
            [name.trim(), email.toLowerCase(), hashedPassword, role]
        );

        res.status(201).json({ 
            message: 'User registered successfully' 
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ 
            message: 'Error during registration' 
        });
    }
});
// Login endpoint
// Login endpoint
// Add new auditorium
// Add this SQL query to create the auditoriums table if it doesn't exist
const createAuditoriumsTable = async () => {
  try {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS auditoriums (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        capacity INT NOT NULL,
        location VARCHAR(255),
        description TEXT,
        facilities TEXT,
        status ENUM('available', 'maintenance') DEFAULT 'available',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Auditoriums table created/verified');
  } catch (error) {
    console.error('Error creating auditoriums table:', error);
  }
};

// Add this after testConnection();
createAuditoriumsTable();
// Get available (empty) auditoriums
app.get('/api/auditoriums/available', async (req, res) => {
    try {
        const [auditoriums] = await pool.execute(
            'SELECT * FROM auditoriums WHERE status = ?',
            ['empty']
        );
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching available auditoriums' });
    }
});

// Update auditorium status
app.put('/api/admin/auditoriums/:id/status', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { status } = req.body;
        const auditoriumId = req.params.id;

        await pool.execute(
            'UPDATE auditoriums SET status = ? WHERE id = ?',
            [status, auditoriumId]
        );

        res.json({ message: 'Auditorium status updated successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error updating auditorium status' });
    }
});
// Update the add auditorium endpoint
app.post('/api/admin/auditoriums', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { name, capacity, location, description, facilities } = req.body;
        
        // Validate required fields
        if (!name || !capacity) {
            return res.status(400).json({ message: 'Name and capacity are required' });
        }

        // Convert capacity to number
        const capacityNum = parseInt(capacity);
        if (isNaN(capacityNum) || capacityNum <= 0) {
            return res.status(400).json({ message: 'Invalid capacity value' });
        }

        const [result] = await pool.execute(
            'INSERT INTO auditoriums (name, capacity, location, description, facilities) VALUES (?, ?, ?, ?, ?)',
            [name.trim(), capacityNum, location || '', description || '', facilities || '']
        );

        res.status(201).json({ 
            message: 'Auditorium added successfully',
            auditoriumId: result.insertId 
        });
    } catch (error) {
        console.error('Error adding auditorium:', error);
        res.status(500).json({ message: 'Error adding auditorium: ' + error.message });
    }
});
// Get bookings for specific auditorium
app.get('/api/bookings/auditorium/:id', authenticateToken, async (req, res) => {
    try {
        const [bookings] = await pool.execute(
            `SELECT b.*, u.name as user_name 
             FROM bookings b
             JOIN users u ON b.user_id = u.id
             WHERE b.auditorium_id = ?
             ORDER BY b.event_date ASC`,
            [req.params.id]
        );
        res.json(bookings);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching bookings' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const [users] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Make sure role is included in the token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Send role in response
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role // Make sure this is being sent
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error during login' });
    }
});
// Get all auditoriums
app.get('/api/auditoriums', async (req, res) => {
    try {
        const [auditoriums] = await pool.execute('SELECT * FROM auditoriums');
        res.json(auditoriums);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching auditoriums' });
    }
});

// Create booking
app.post('/api/bookings', authenticateToken, async (req, res) => {
    try {
        const { auditoriumId, eventName, eventDate, startTime, endTime } = req.body;
        const userId = req.user.id;

        const [result] = await pool.execute(
            `INSERT INTO bookings (user_id, auditorium_id, event_name, event_date, start_time, end_time)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, auditoriumId, eventName, eventDate, startTime, endTime]
        );

        res.status(201).json({
            message: 'Booking created successfully',
            bookingId: result.insertId
        });
    } catch (error) {
        console.error('Error in /api/bookings route:', error);
        res.status(500).json({ message: 'Error creating booking' });
    }
});

// Get user's bookings
app.get('/api/bookings/user', authenticateToken, async (req, res) => {
    try {
        const [bookings] = await pool.execute(
            `SELECT b.*, a.name as auditorium_name
             FROM bookings b
             JOIN auditoriums a ON b.auditorium_id = a.id
             WHERE b.user_id = ?
             ORDER BY b.event_date DESC`,
            [req.user.id]
        );
        res.json(bookings);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching bookings' });
    }
});

// Admin: Get all bookings
app.get('/api/admin/bookings', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const [bookings] = await pool.execute(
            `SELECT b.*, u.name as user_name, u.email as user_email, 
                     a.name as auditorium_name
             FROM bookings b
             JOIN users u ON b.user_id = u.id
             JOIN auditoriums a ON b.auditorium_id = a.id
             ORDER BY b.created_at DESC`
        );
        res.json(bookings);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching bookings' });
    }
});

// Admin: Update booking status
app.put('/api/admin/bookings/:id', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        const { status } = req.body;
        const bookingId = req.params.id;

        await pool.execute(
            'UPDATE bookings SET status = ? WHERE id = ?',
            [status, bookingId]
        );

        res.json({ message: 'Booking status updated successfully' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error updating booking' });
    }
});
// Get admin dashboard data
app.get('/api/admin/dashboard', authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access required' });
        }

        // Get all stats for admin
        const [auditoriumCount] = await pool.execute('SELECT COUNT(*) as count FROM auditoriums');
        const [totalBookings] = await pool.execute('SELECT COUNT(*) as count FROM bookings');
        const [pendingBookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE status = ?',
            ['pending']
        );
        const [recentBookings] = await pool.execute(
            `SELECT b.*, u.name as user_name, a.name as auditorium_name 
             FROM bookings b
             JOIN users u ON b.user_id = u.id
             JOIN auditoriums a ON b.auditorium_id = a.id
             ORDER BY b.created_at DESC LIMIT 5`
        );

        res.json({
            stats: {
                totalAuditoriums: auditoriumCount[0].count,
                totalBookings: totalBookings[0].count,
                pendingBookings: pendingBookings[0].count
            },
            recentBookings
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching admin dashboard data' });
    }
});

// Get user dashboard data
app.get('/api/user/dashboard', authenticateToken, async (req, res) => {
    try {
        // Get user-specific stats
        const [userBookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE user_id = ?',
            [req.user.id]
        );
        const [pendingBookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE user_id = ? AND status = ?',
            [req.user.id, 'pending']
        );
        const [recentBookings] = await pool.execute(
            `SELECT b.*, a.name as auditorium_name 
             FROM bookings b
             JOIN auditoriums a ON b.auditorium_id = a.id
             WHERE b.user_id = ?
             ORDER BY b.created_at DESC LIMIT 5`,
            [req.user.id]
        );

        res.json({
            stats: {
                totalBookings: userBookings[0].count,
                pendingBookings: pendingBookings[0].count
            },
            recentBookings
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching user dashboard data' });
    }
});
// Dashboard stats
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        const [auditoriumCount] = await pool.execute('SELECT COUNT(*) as count FROM auditoriums');
        const [totalBookings] = await pool.execute('SELECT COUNT(*) as count FROM bookings');
        const [pendingBookings] = await pool.execute(
            'SELECT COUNT(*) as count FROM bookings WHERE status = ?',
            ['pending']
        );

        res.json({
            totalAuditoriums: auditoriumCount[0].count,
            totalBookings: totalBookings[0].count,
            pendingBookings: pendingBookings[0].count
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ message: 'Error fetching dashboard stats' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:\${PORT}`);
});
