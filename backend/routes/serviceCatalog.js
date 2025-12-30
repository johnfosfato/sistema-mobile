
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Listar serviços
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase.from('service_catalog').select('*');
        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Adicionar serviço
router.post('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('service_catalog')
            .insert([req.body])
            .select();
        if (error) throw error;
        res.status(201).json(data);
    } catch (err) {
        console.error("Error creating service:", err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
