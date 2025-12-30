
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

router.get('/stats', async (req, res) => {
    try {
        // Exemplo de rota de dashboard agregando dados
        // Para simplificar, vamos fazer count simples, mas no futuro poderíamos usar queries complexas

        const { count: customersCount } = await supabase.from('customers').select('*', { count: 'exact', head: true });
        const { count: inventoryCount } = await supabase.from('inventory').select('*', { count: 'exact', head: true });
        const { count: salesCount } = await supabase.from('sales').select('*', { count: 'exact', head: true });
        const { count: osCount } = await supabase.from('service_orders').select('*', { count: 'exact', head: true });

        res.json({
            customers: customersCount,
            inventoryItems: inventoryCount,
            sales: salesCount,
            activeServiceOrders: osCount
        });
    } catch (err) { res.status(500).json({ error: err.message }) }
});

module.exports = router;
