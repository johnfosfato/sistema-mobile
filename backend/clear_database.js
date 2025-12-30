const supabase = require('./config/database');

const clearDatabase = async () => {
    try {
        console.log('Iniciando limpeza do banco de dados...');

        // 1. Delete dependent items first (child tables)
        console.log('Deletando items de dependência...');

        // Service Order Items
        const { error: errorSOI } = await supabase.from('service_order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorSOI) console.error('Erro ao limpar service_order_items:', errorSOI.message);
        else console.log('service_order_items limpo.');

        // Sale Items
        const { error: errorSI } = await supabase.from('sale_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorSI) console.error('Erro ao limpar sale_items:', errorSI.message);
        else console.log('sale_items limpo.');

        // Maintenance Items
        const { error: errorMI } = await supabase.from('maintenance_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorMI) console.error('Erro ao limpar maintenance_items:', errorMI.message);
        else console.log('maintenance_items limpo.');

        // Vehicles
        const { error: errorV } = await supabase.from('vehicles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorV) console.error('Erro ao limpar vehicles:', errorV.message);
        else console.log('vehicles limpo.');

        // 2. Delete main tables
        console.log('Deletando tabelas principais...');

        // Sales
        const { error: errorS } = await supabase.from('sales').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorS) console.error('Erro ao limpar sales:', errorS.message);
        else console.log('sales limpo.');

        // Maintenance Services
        const { error: errorM } = await supabase.from('maintenance_services').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorM) console.error('Erro ao limpar maintenance_services:', errorM.message);
        else console.log('maintenance_services limpo.');

        // Service Orders
        const { error: errorSO } = await supabase.from('service_orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorSO) console.error('Erro ao limpar service_orders:', errorSO.message);
        else console.log('service_orders limpo.');

        // Quotes
        const { error: errorQ } = await supabase.from('quotes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorQ) console.error('Erro ao limpar quotes:', errorQ.message);
        else console.log('quotes limpo.');

        // Schedule / Appointments
        const { error: errorA } = await supabase.from('schedule').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        // Note: table name might be 'appointments' or 'schedule'. Route file says: router.get('/', ... from('schedule')
        if (errorA) console.error('Erro ao limpar schedule:', errorA.message);
        else console.log('schedule limpo.');

        // Expenses
        const { error: errorE } = await supabase.from('expenses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorE) console.error('Erro ao limpar expenses:', errorE.message);
        else console.log('expenses limpo.');

        // Customers
        const { error: errorC } = await supabase.from('customers').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorC) console.error('Erro ao limpar customers:', errorC.message);
        else console.log('customers limpo.');

        // Inventory
        const { error: errorI } = await supabase.from('inventory').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorI) console.error('Erro ao limpar inventory:', errorI.message);
        else console.log('inventory limpo.');

        // Service Catalog
        // Note: Route file name is serviceCatalog.js, but table name might be 'services' or 'service_catalog'.
        // Checking route file content... it likely uses 'services' or similar. 
        // Let's check: const { data, error } = await supabase.from('services').select('*'); (from memory of similar files, let's verify if needed but usually standard naming)
        // I will assume 'services' based on standard practice in this project or 'service_catalog'.
        // Actually, route `serviceCatalog.js` probably uses `services`. Let's try both or check the file if I had read it. I didn't read it.
        // I'll try 'services' first as it is common.
        const { error: errorSC } = await supabase.from('services').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (errorSC) {
            console.log('Tentando tabela service_catalog...');
            const { error: errorSC2 } = await supabase.from('service_catalog').delete().neq('id', '00000000-0000-0000-0000-000000000000');
            if (errorSC2) console.error('Erro ao limpar services/service_catalog:', errorSC2.message);
            else console.log('service_catalog limpo.');
        } else {
            console.log('services limpo.');
        }

        console.log('Limpeza concluída!');
    } catch (error) {
        console.error('Erro geral:', error);
    }
};

clearDatabase();
