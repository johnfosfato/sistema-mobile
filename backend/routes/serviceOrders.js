
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Criar OS
router.post('/', async (req, res) => {
    try {
        const {
            customerId, customerName, bikeModel, bikePlate, mechanic,
            status, items, totalParts, totalLabor, totalValue, workDescription
        } = req.body;

        const { data: os, error: osError } = await supabase
            .from('service_orders')
            .insert([{
                customer_id: customerId,
                customer_name: customerName,
                bike_model: bikeModel,
                bike_plate: bikePlate,
                mechanic,
                status,
                total_parts: totalParts,
                total_labor: totalLabor,
                total_value: totalValue,
                work_description: workDescription
            }])
            .select()
            .single();

        if (osError) throw osError;

        if (items && items.length > 0) {
            const osItems = items.map(i => ({
                service_order_id: os.id,
                name: i.name,
                quantity: i.quantity,
                unit_price: i.unitPrice,
                total: i.total,
                type: i.type
            }));
            await supabase.from('service_order_items').insert(osItems);
        }

        res.status(201).json(os);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase.from('service_orders').select('*, service_order_items(*)').order('date', { ascending: false });
        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Atualizar Status
router.patch('/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const { error } = await supabase.from('service_orders').update({ status }).eq('id', req.params.id);
        if (error) throw error;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
