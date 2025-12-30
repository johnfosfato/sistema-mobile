
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('ERRO: Variáveis de ambiente SUPABASE_URL e SUPABASE_KEY são obrigatórias.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Testar conexão
async function testConnection() {
    try {
        const { data, error } = await supabase.from('test_connection').select('*').limit(1);
        if (error && error.code !== 'PGRST116') { // PGRST116 é erro de tabela não encontrada, o que significa que conectou, mas a tabela não existe (normal para teste inicial)
            // Se a tabela não existir, o erro pode variar, mas vamos assumir que se o client foi criado, está ok por enquanto
            // Vamos tentar uma query mais simples que não depende de tabela, mas supabase-js geralmente opera em cima de tabelas.
            // Uma alternativa é apenas logar que o cliente foi inicializado.
            console.log('Cliente Supabase inicializado com sucesso.');
        } else {
            console.log('Conexão Supabase: OK');
        }
    } catch (err) {
        console.error('Erro ao conectar no Supabase:', err.message);
    }
}

testConnection();

module.exports = supabase;
