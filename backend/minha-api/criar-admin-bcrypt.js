const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const User = require('./src/models/User');

async function criarAdmin() {
    try {
        console.log('🔍 Conectando ao MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado!\n');

        // DELETAR ADMIN EXISTENTE
        await User.deleteMany({ email: 'admin@final.com' });
        console.log('🗑️ Admin antigo removido');

        // CRIAR NOVO ADMIN
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);
        console.log('🔐 Hash gerado:', hashedPassword);

        const admin = new User({
            nome: 'Admin Final',
            email: 'admin@final.com',
            senha: hashedPassword,
            tipo: 'admin',
            status: 'ativo'
        });

        await admin.save();
        console.log('✅ ADMIN CRIADO COM SUCESSO!');
        console.log('='.repeat(40));
        console.log(`📧 Email: admin@final.com`);
        console.log(`🔑 Senha: 123456`);
        console.log(`🔐 Hash: ${admin.senha}`);
        console.log('='.repeat(40));

        // TESTAR LOGIN DIRETO
        console.log('\n🔐 Testando login...');
        const isValid = await bcrypt.compare('123456', admin.senha);
        console.log(`✅ Senha válida? ${isValid ? '✅ SIM' : '❌ NÃO'}`);

        console.log('\n📌 AGORA TESTE NO POWERSHELL:');
        console.log("Invoke-RestMethod -Uri \"http://localhost:5000/api/auth/login\" -Method POST -ContentType \"application/json\" -Body '{\"email\":\"admin@final.com\",\"senha\":\"123456\"}'");

    } catch (error) {
        console.error('❌ Erro:', error.message);
        console.error(error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado');
    }
}

criarAdmin();