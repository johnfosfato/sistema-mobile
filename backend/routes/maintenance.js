
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Registrar Manutenção/Serviço Rápido
router.post('/', async (req, res) => {
    try {
        const {
            bikeYear, bikePlate, defects,
            serviceDescription, serviceValue, totalValue, partsUsed, mechanic,
            paymentMethod, status
        } = req.body;

        // 1. Criar registro de manutenção
        const { data: maintenance, error: maintError } = await supabase
            .from('maintenance_services')
            .insert([{
                customer_name: customerName,
                bike_model: bikeModel,
                bike_year: bikeYear,
                bike_plate: bikePlate,
                defects,
                service_description: serviceDescription,
                service_value: serviceValue,
                total_value: totalValue,
                mechanic,
                payment_method: paymentMethod,
                status
            }])
            .select()
            .single();

        if (maintError) throw maintError;

        // 2. Inserir peças usadas e baixar estoque
        if (partsUsed && partsUsed.length > 0) {
            const itemsToInsert = partsUsed.map(p => ({
                maintenance_id: maintenance.id,
                item_id: p.itemId,
                quantity: p.quantity,
                price_at_sale: p.priceAtSale
            }));

            const { error: itemsError } = await supabase.from('maintenance_items').insert(itemsToInsert);
            if (itemsError) throw itemsError;

            // Baixar Estoque
            for (const part of partsUsed) {
                const { data: curr } = await supabase.from('inventory').select('current_stock').eq('id', part.itemId).single();
                if (curr) {
                    await supabase.from('inventory').update({ current_stock: curr.current_stock - part.quantity }).eq('id', part.itemId);
                }
            }
        }

        res.status(201).json(maintenance);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase.from('maintenance_services').select('*, maintenance_items(*)');
        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
