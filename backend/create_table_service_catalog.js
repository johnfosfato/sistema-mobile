
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTable() {
    console.log('Verificando tabela service_catalog...');

    // Check if table exists (by trying to select)
    const { error: tableError } = await supabase.from('service_catalog').select('count').limit(1);

    if (tableError) {
        console.error('ERRO: Tabela service_catalog não encontrada ou erro de permissão.');
        console.error('Detalhes:', tableError.message);
        console.log('\nPOR FAVOR, CRIE A TABELA NO SUPABASE COM O SEGUINTE SQL:');
        console.log(`
        CREATE TABLE service_catalog (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT,
            "compatibleModels" TEXT[],
            years TEXT,
            price NUMERIC,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        `);
        return;
    } else {
        console.log("Tabela service_catalog existe!");
    }
}

createTable();
