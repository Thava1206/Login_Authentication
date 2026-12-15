const express = require('express');
const db = require('./database');
const bcrypt = require('bcryptjs');

const router = express.Router();

const SALT_ROUND = 12;

const insertUser = db.prepare('INSERT INTO users (username, email, password_hash) VALUES (?,?,?)');
const searchAccount = db.prepare('SELECT * FROM users WHERE email = ?');
router.get('/users', (req,res) => {
    const users = db.prepare('SELECT id, username, email FROM users').all();
    res.json(users);
});
router.post('/signup', async (req,res)=> {
    const { username , email , password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            error: 'Username, email, and password are all required'
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, SALT_ROUND);
        const info = insertUser.run(username, email, passwordHash);
        res.status(201).json({ id: info.lastInsertRowid, username, email});
    } catch (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(409).json({error : "Email or Username already exist"});
        }
        res.status(500).json({ error: 'Database error'});
    }
});
router.post('/login', async (req,res)=>{
    const {email, password} = req.body;
    //for now user can only use email to login
    //future we will implement an either or
    if (!email || !password) {
        return res.status(400).json({
            error: 'Email and password are required'
        });
    };
    const user = searchAccount.get(email);
    const ok = user && await bcrypt.compare(password, user.password_hash);

    if (!ok) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({ id: user.id, username: user.username, email: user.email });
});

module.exports = router;
