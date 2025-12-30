
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Listar estoque
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('inventory')
            .select('*')
            .order('name', { ascending: true });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Adicionar item ao estoque
router.post('/', async (req, res) => {
    try {
        const item = req.body;
        // Remover ID se vier vazio para o BD gerar
        if (!item.id) delete item.id;

        const { data, error } = await supabase
            .from('inventory')
            .insert([item])
            .select();

        if (error) throw error;
        res.status(201).json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Atualizar item
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const { data, error } = await supabase
            .from('inventory')
            .update(updates)
            .eq('id', id)
            .select();

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Deletar item
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase.from('inventory').delete().eq('id', id);
        if (error) throw error;
        res.json({ message: 'Item deletado' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
