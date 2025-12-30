
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Listar todos os clientes (com seus veículos)
router.get('/', async (req, res) => {
    try {
        const { data: customers, error } = await supabase
            .from('customers')
            .select('*, vehicles(*)');

        if (error) throw error;
        res.json(customers);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Criar novo cliente
router.post('/', async (req, res) => {
    try {
        const { name, phone, address, bikes } = req.body;

        // 1. Criar Cliente
        const { data: customer, error: customerError } = await supabase
            .from('customers')
            .insert([{ name, phone, address }])
            .select()
            .single();

        if (customerError) throw customerError;

        // 2. Se tiver motos, cadastrar
        if (bikes && bikes.length > 0) {
            const vehiclesToInsert = bikes.map(bike => ({
                customer_id: customer.id,
                model: bike.model,
                plate: bike.plate,
                year: bike.year
            }));

            const { error: vehicleError } = await supabase
                .from('vehicles')
                .insert(vehiclesToInsert);

            if (vehicleError) throw vehicleError;
        }

        res.status(201).json(customer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Atualizar cliente
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, address } = req.body;

        const { data, error } = await supabase
            .from('customers')
            .update({ name, phone, address })
            .eq('id', id)
            .select();

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Deletar cliente
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabase.from('customers').delete().eq('id', id);
        if (error) throw error;
        res.json({ message: 'Cliente deletado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Obter histórico de serviços do cliente
router.get('/:id/history', async (req, res) => {
    try {
        const { id } = req.params;

        // Buscar OSs vinculadas ao ID do cliente
        const { data: serviceOrders, error: osError } = await supabase
            .from('service_orders')
            .select('*')
            .eq('customer_id', id)
            .order('date', { ascending: false });

        if (osError) throw osError;

        // Retorna unificado
        res.json(serviceOrders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
