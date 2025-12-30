
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase.from('appointments').select('*').order('date');
        if (error) throw error;
        res.json(data);
    } catch (err) { res.status(500).json({ error: err.message }) }
});

router.post('/', async (req, res) => {
    try {
        const { data, error } = await supabase.from('appointments').insert([req.body]).select();
        if (error) throw error;
        res.status(201).json(data);
    } catch (err) { res.status(500).json({ error: err.message }) }
});

router.delete('/:id', async (req, res) => {
    try {
        const { error } = await supabase.from('appointments').delete().eq('id', req.params.id);
        if (error) throw error;
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }) }
});

router.patch('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('appointments')
            .update(req.body)
            .eq('id', req.params.id)
            .select();

        if (error) throw error;
        res.json(data);
    } catch (err) { res.status(500).json({ error: err.message }) }
});

module.exports = router;
