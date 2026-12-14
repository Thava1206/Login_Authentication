const express = require('express');
const db = require('./database');

const router = express.Router();

router.get('users', (req,res) => {
    const user = db.prepare('SELECT id, email, created_at FROM users').all();
    res.json(users);
});
module.exports = router;