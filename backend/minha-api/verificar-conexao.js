const mongoose = require('mongoose');
require('dotenv').config();

async function verificarConexao() {
    try {
        console.log('🔍 Conectando ao MongoDB...');
        console.log(`📌 URI: ${process.env.MONGO_URI}`);
        
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado!\n');
        
        const dbName = mongoose.connection.db.databaseName;
        console.log(`📚 Banco de dados atual: ${dbName}`);
        
        // Listar coleções
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log(`📋 Coleções: ${collections.map(c => c.name).join(', ') || 'Nenhuma coleção encontrada'}`);
        
        // Verificar se a coleção 'users' existe
        const users = await mongoose.connection.db.collection('users').find({}).toArray();
        console.log(`\n👤 Total de usuários: ${users.length}`);
        
        if (users.length > 0) {
            users.forEach(u => {
                console.log(`   - ${u.email} (${u.tipo})`);
            });
        } else {
            console.log('   Nenhum usuário encontrado');
        }
        
    } catch (error) {
        console.error('❌ Erro:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado');
    }
}

verificarConexao();