const express = require('express');
const session = require('express-session');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET || 'replace-this-development-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 60000,
        httpOnly: true,
        sameSite: 'lax'
    }
}));

app.get('/', (req, res) => {
    res.send(`
        <h2>User Login</h2>
        <form method="POST" action="/login">
            Username: <input type="text" name="username" required><br><br>
            Password: <input type="password" name="password" required><br><br>
            <button type="submit">Login</button>
        </form>
    `);
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Demo credentials for this laboratory experiment only.
    if (username === 'admin' && password === '1234') {
        return req.session.regenerate(error => {
            if (error) return res.status(500).send('Session error');
            req.session.username = username;
            req.session.visits = 0;
            return res.redirect('/dashboard');
        });
    }

    return res.status(401).send('Invalid username or password');
});

app.get('/dashboard', (req, res) => {
    if (!req.session.username) {
        return res.status(401).send('Please login first. <a href="/">Login</a>');
    }

    req.session.visits += 1;
    return res.send(`
        <h2>Welcome ${req.session.username}</h2>
        <p>You are successfully logged in.</p>
        <p>Number of visits: ${req.session.visits}</p>
        <a href="/dashboard">Refresh Dashboard</a><br><br>
        <a href="/logout">Logout</a>
    `);
});

app.get('/logout', (req, res) => {
    req.session.destroy(error => {
        if (error) return res.status(500).send('Unable to logout');
        res.clearCookie('connect.sid');
        return res.send('Logged out successfully! <a href="/">Login Again</a>');
    });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

module.exports = app;
