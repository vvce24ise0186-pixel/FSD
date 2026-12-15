const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const bcrypt = require('bcrypt');

const User = require('./models/User');
const Student = require('./models/Student');
const authorize = require('./middleware/authorize');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/CollegeDB')
    .then(() => console.log('MongoDB connected'))
    .catch(error => console.error('MongoDB connection error:', error));

app.use(session({
    secret: process.env.SESSION_SECRET || 'replace-this-development-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' }
}));

require('./config/passport')(passport);
app.use(passport.initialize());
app.use(passport.session());

app.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }
        if (await User.findOne({ username })) {
            return res.status(409).json({ message: 'Username already exists' });
        }

        // Public registration always creates a normal user.
        const hashedPassword = await bcrypt.hash(password, 10);
        await new User({ username, password: hashedPassword, role: 'user' }).save();
        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Username already exists' });
        }
        return res.status(500).json({ message: 'Registration failed' });
    }
});

app.post('/login', (req, res, next) => {
    passport.authenticate('local', (error, user) => {
        if (error) return next(error);
        if (!user) return res.status(401).json({ message: 'Invalid username or password' });
        req.logIn(user, loginError => {
            if (loginError) return next(loginError);
            return res.json({
                message: 'Login successful',
                username: user.username,
                role: user.role
            });
        });
    })(req, res, next);
});

app.get('/', (req, res) => res.send('Welcome to College Management System'));

app.get('/admin', authorize('admin'), (req, res) => {
    res.json({ message: 'Welcome Admin. You can manage student records.' });
});

app.post('/students', authorize('admin'), async (req, res) => {
    try {
        const student = await new Student({
            usn: req.body.usn,
            name: req.body.name,
            branch: req.body.branch,
            semester: req.body.semester
        }).save();
        return res.status(201).json({ message: 'Student added successfully', student });
    } catch (error) {
        return res.status(400).json({ message: 'Student insertion failed' });
    }
});

app.get('/students', authorize('admin', 'user'), async (req, res) => {
    try {
        const students = await Student.find();
        return res.json({ message: 'Student records retrieved successfully', students });
    } catch (error) {
        return res.status(500).json({ message: 'Error retrieving student records' });
    }
});

app.delete('/students/:id', authorize('admin'), async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        return res.json({ message: 'Student record deleted successfully', deletedStudent: student });
    } catch (error) {
        return res.status(400).json({ message: 'Invalid student ID or deletion failed' });
    }
});

app.post('/logout', (req, res, next) => {
    req.logout(error => {
        if (error) return next(error);
        req.session.destroy(destroyError => {
            if (destroyError) return next(destroyError);
            res.clearCookie('connect.sid');
            return res.json({ message: 'Logged out successfully' });
        });
    });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

module.exports = app;
