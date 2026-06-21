const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// 🔥 COLOQUE SUA URI AQUI (do seu .env)
const MONGO_URI = "mongodb+srv://brunokiarenjesus_db_user:7oTUwCeeOcCTiKus@cre.d2nrgyu.mongodb.net/?appName=cre";

// Importar o modelo User
const User = require('./src/models/User');

async function criarAdmin() {
    try {
        console.log('🔍 Conectando ao MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Conectado com sucesso!\n');

        // Verificar se o admin já existe
        const adminExistente = await User.findOne({ email: 'admin@creche.com' });
        
        if (adminExistente) {
            console.log('👤 Usuário admin já existe!');
            console.log(`📧 Email: ${adminExistente.email}`);
            console.log(`🔐 Senha (hash): ${adminExistente.senha}`);
            
            // Testar se a senha está correta
            const isValid = await bcrypt.compare('admin123', adminExistente.senha);
            console.log(`🔑 Senha "admin123" é válida? ${isValid ? '✅ SIM' : '❌ NÃO'}`);
            
            if (!isValid) {
                console.log('\n🔄 Senha inválida! Corrigindo...');
                const salt = await bcrypt.genSalt(10);
                adminExistente.senha = await bcrypt.hash('admin123', salt);
                await adminExistente.save();
                console.log('✅ Senha corrigida com sucesso!');
            }
        } else {
            console.log('📝 Criando novo usuário admin...');
            
            const admin = new User({
                nome: 'Administrador',
                email: 'admin@creche.com',
                senha: 'admin123', // O pre('save') vai fazer o hash
                tipo: 'admin',
                status: 'ativo'
            });
            
            await admin.save();
            console.log('✅ ADMIN CRIADO COM SUCESSO!');
            console.log(`📧 Email: admin@creche.com`);
            console.log(`🔑 Senha: admin123`);
            console.log(`🔐 Hash: ${admin.senha}`);
        }

        console.log('\n' + '='.repeat(50));
        console.log('📌 AGORA TESTE NO POWERSHELL:');
        console.log('='.repeat(50));
        console.log(`Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"admin@creche.com","senha":"admin123"}'`);
        console.log('='.repeat(50));

    } catch (error) {
        console.error('❌ Erro:', error.message);
        console.error(error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado do MongoDB');
    }
}

criarAdmin();