const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./src/models/User');

async function testarLogin() {
    try {
        console.log('🔍 Conectando ao MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado!\n');

        // Buscar o usuário
        const user = await User.findOne({ email: 'admin@final.com' });
        
        if (!user) {
            console.log('❌ Usuário admin@final.com NÃO ENCONTRADO!');
            console.log('Criando agora...\n');
            
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('123456', salt);
            
            const novo = new User({
                nome: 'Admin Final',
                email: 'admin@final.com',
                senha: hashedPassword,
                tipo: 'admin',
                status: 'ativo'
            });
            
            await novo.save();
            console.log('✅ Usuário criado com sucesso!');
            console.log(`📧 Email: admin@final.com`);
            console.log(`🔑 Senha: 123456`);
            console.log(`🔐 Hash: ${novo.senha}\n`);
            
            // Testar a senha
            const isValid = await bcrypt.compare('123456', novo.senha);
            console.log(`🔑 Teste de senha: ${isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
            
        } else {
            console.log('👤 USUÁRIO ENCONTRADO:');
            console.log(`   Email: ${user.email}`);
            console.log(`   Nome: ${user.nome}`);
            console.log(`   Tipo: ${user.tipo}`);
            console.log(`   Hash: ${user.senha}`);
            console.log(`   Hash começa com $2a? ${user.senha?.startsWith('$2a') ? '✅ SIM' : '❌ NÃO'}`);
            console.log(`   Hash começa com $2b? ${user.senha?.startsWith('$2b') ? '✅ SIM' : '❌ NÃO'}\n`);
            
            // Testar a senha
            console.log('🔐 Testando senha "123456"...');
            const isValid = await bcrypt.compare('123456', user.senha);
            console.log(`   Resultado: ${isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
            
            if (!isValid) {
                console.log('\n🔄 A senha está incorreta. Corrigindo...');
                const salt = await bcrypt.genSalt(10);
                user.senha = await bcrypt.hash('123456', salt);
                await user.save();
                console.log('✅ Senha corrigida!');
                console.log(`   Novo hash: ${user.senha}`);
                
                const test = await bcrypt.compare('123456', user.senha);
                console.log(`   Teste após correção: ${test ? '✅ VÁLIDA' : '❌ INVÁLIDA'}`);
            }
        }

        console.log('\n' + '='.repeat(50));
        console.log('📌 DEPOIS DE CORRIGIR, TESTE NO POWERSHELL:');
        console.log('='.repeat(50));
        console.log(`Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body ''{"email":"admin@final.com","senha":"123456"}''`);
        console.log('='.repeat(50));

    } catch (error) {
        console.error('❌ Erro:', error.message);
        console.error(error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Desconectado');
    }
}

testarLogin();