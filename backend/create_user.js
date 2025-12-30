
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createUser() {
    console.log('Tentando criar usuário Admin...');

    // Check if table exists (by trying to select)
    const { error: tableError } = await supabase.from('users').select('count').limit(1);

    if (tableError) {
        console.error('ERRO: Tabela users não encontrada ou erro de permissão.');
        console.error('Detalhes:', tableError.message);
        console.log('\nPOR FAVOR, CRIE A TABELA NO SUPABASE COM O SEGUINTE SQL:');
        console.log(`
        CREATE TABLE users (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'admin',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        `);
        return;
    }

    const { data, error } = await supabase
        .from('users')
        .insert([
            { username: 'Admin', password: '101259', role: 'admin' }
        ])
        .select();

    if (error) {
        console.error('Erro ao criar usuário:', error.message);
    } else {
        console.log('Usuário criado com sucesso:', data);
    }
}

createUser();
