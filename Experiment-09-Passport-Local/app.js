const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const session = require('express-session');
const bcrypt = require('bcrypt');
const User = require('./models/User');

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/PassportDB')
    .then(() => console.log('MongoDB connected'))
    .catch(error => console.error('MongoDB connection error:', error));

app.use(session({
    secret: process.env.SESSION_SECRET || 'replace-this-development-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' }
}));

passport.use(new LocalStrategy(async (username, password, done) => {
    try {
        const user = await User.findOne({ username });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return done(null, false);
        }
        return done(null, user);
    } catch (error) {
        return done(error);
    }
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user || false);
    } catch (error) {
        done(error);
    }
});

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
        const hashedPassword = await bcrypt.hash(password, 10);
        await new User({ username, password: hashedPassword }).save();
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
            return res.json({ message: 'Login successful', username: user.username });
        });
    })(req, res, next);
});

app.get('/home', (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Unauthorized. Please login first.' });
    }
    return res.json({ message: 'Welcome to Home Page', username: req.user.username });
});

app.post('/logout', (req, res, next) => {
    req.logout(error => {
        if (error) return next(error);
        req.session.destroy(destroyError => {
            if (destroyError) return next(destroyError);
            res.clearCookie('connect.sid');
            return res.json({ message: 'Logout successful' });
        });
    });
});

const PORT = process.env.PORT || 3001;
if (require.main === module) {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
