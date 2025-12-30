
const express = require('express');
const router = express.Router();
const supabase = require('../config/database');

// Registrar Venda
router.post('/', async (req, res) => {
    try {
        const { customerName, totalAmount, paymentMethod, items, type, mechanic } = req.body;

        // 1. Salvar cabeçalho da venda
        const { data: sale, error: saleError } = await supabase
            .from('sales')
            .insert([{ customer_name: customerName, total_amount: totalAmount, payment_method: paymentMethod, type, mechanic }])
            .select()
            .single();

        if (saleError) throw saleError;

        // 2. Salvar itens da venda e baixar estoque
        if (items && items.length > 0) {
            // Prepara inserção na tabela sale_items
            const saleItems = items.map(item => ({
                sale_id: sale.id,
                item_id: item.itemId,
                quantity: item.quantity,
                price_at_sale: item.priceAtSale
            }));

            const { error: itemsError } = await supabase.from('sale_items').insert(saleItems);
            if (itemsError) throw itemsError;

            // Baixar Estoque (Simples)
            // Nota: Em produção idealmente usaria uma RPC (Procedure) SQL para ser atômico, mas aqui faremos via loop frontend-backend
            for (const item of items) {
                // Buscar estoque atual
                const { data: currentItem } = await supabase.from('inventory').select('current_stock').eq('id', item.itemId).single();
                if (currentItem) {
                    await supabase.from('inventory')
                        .update({ current_stock: currentItem.current_stock - item.quantity })
                        .eq('id', item.itemId);
                }
            }
        }

        res.status(201).json(sale);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Listar Vendas
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase.from('sales').select('*, sale_items(*)').order('date', { ascending: false });
        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
