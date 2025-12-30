
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Check if user exists in 'users' table
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .ilike('username', username)
            .eq('password', password)
            .maybeSingle();

        if (error || !users) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        res.json({ user: users });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
