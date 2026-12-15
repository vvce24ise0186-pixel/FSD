const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

const users = [];

function getSecretKey() {
    return process.env.JWT_SECRET || 'replace-this-development-jwt-secret';
}

router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        if (users.some(user => user.username === username)) {
            return res.status(409).json({ message: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        users.push({ username, password: hashedPassword });

        return res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Registration failed' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = users.find(item => item.username === username);

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const token = jwt.sign(
            { username: user.username },
            getSecretKey(),
            { expiresIn: '1h' }
        );

        return res.json({ message: 'Login successful', token });
    } catch (error) {
        return res.status(500).json({ message: 'Login failed' });
    }
});

router.get('/profile', authMiddleware, (req, res) => {
    res.json({ message: 'Access granted', user: req.user });
});

module.exports = router;
