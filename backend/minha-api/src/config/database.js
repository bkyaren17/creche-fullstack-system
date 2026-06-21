const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            dbName: 'crechesystemfullstack' // ← Nome exato do banco
        });

        console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
        console.log(`📚 Banco de dados: ${conn.connection.db.databaseName}`);
        console.log(`📂 Coleção de usuários: users`);
    } catch (error) {
        console.error('❌ Erro ao conectar ao MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;