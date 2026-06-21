const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// 🔥 USANDO A VARIÁVEL CORRETA DO SEU .env
const User = require('./src/models/User');

async function diagnostic() {
    try {
        console.log('🔍 Conectando ao MongoDB...');
        console.log(`📌 Usando URI: ${process.env.MONGO_URI}`); // ← Verificando se está lendo
        
        await mongoose.connect(process.env.MONGO_URI); // ← Mudado de MONGODB_URI para MONGO_URI
        console.log('✅ Conectado!\n');

        // 1. Verificar todos os usuários
        const users = await User.find({});
        console.log(`📋 Total de usuários: ${users.length}\n`);

        if (users.length === 0) {
            console.log('❌ NENHUM USUÁRIO ENCONTRADO!');
            console.log('Vamos criar um agora...\n');
            
            const admin = new User({
                nome: 'Administrador',
                email: 'admin@creche.com',
                senha: 'admin123',
                tipo: 'admin',
                status: 'ativo'
            });
            
            await admin.save();
            console.log('✅ USUÁRIO CRIADO COM SUCESSO!');
            console.log(`📧 Email: admin@creche.com`);
            console.log(`🔑 Senha: admin123`);
            console.log(`🔐 Hash: ${admin.senha}\n`);
            
        } else {
            users.forEach((user, i) => {
                console.log(`👤 Usuário ${i + 1}:`);
                console.log(`   Email: ${user.email}`);
                console.log(`   Nome: ${user.nome}`);
                console.log(`   Tipo: ${user.tipo}`);
                console.log(`   Status: ${user.status}`);
                console.log(`   Senha (hash): ${user.senha}`);
                console.log(`   Hash começa com $2a? ${user.senha?.startsWith('$2a') ? '✅ SIM' : '❌ NÃO'}`);
                console.log('');
            });
        }

        // 2. Verificar especificamente o admin
        const admin = await User.findOne({ email: 'admin@creche.com' });
        if (admin) {
            console.log('🔐 Testando senha "admin123" para admin@creche.com...');
            
            const isValid = await bcrypt.compare('admin123', admin.senha);
            console.log(`   Resultado bcrypt.compare: ${isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
            
            if (!isValid) {
                console.log('\n🔄 Corrigindo senha...');
                const salt = await bcrypt.genSalt(10);
                admin.senha = await bcrypt.hash('admin123', salt);
                await admin.save();
                console.log('✅ Senha corrigida!');
                
                const newTest = await bcrypt.compare('admin123', admin.senha);
                console.log(`   Nova senha válida? ${newTest ? '✅ SIM' : '❌ NÃO'}`);
            }
        } else {
            console.log('\n❌ Usuário admin@creche.com NÃO ENCONTRADO!');
            console.log('Criando agora...\n');
            
            const newAdmin = new User({
                nome: 'Administrador',
                email: 'admin@creche.com',
                senha: 'admin123',
                tipo: 'admin',
                status: 'ativo'
            });
            await newAdmin.save();
            console.log('✅ Admin criado com sucesso!');
            console.log(`📧 Email: admin@creche.com`);
            console.log(`🔑 Senha: admin123`);
        }

        console.log('\n📌 AGORA TESTE NO POWERSHELL:');
        console.log('Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body \'{"email":"admin@creche.com","senha":"admin123"}\'');
    } catch (error) {
        console.error('❌ Erro:', error.message);
        console.error(error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado do MongoDB');
    }
}

diagnostic();