const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./src/models/User');

async function verificar() {
    try {
        console.log('🔍 Conectando ao MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado!\n');

        // 1. VER TODOS OS USUÁRIOS
        const allUsers = await User.find({});
        console.log(`📋 Total de usuários: ${allUsers.length}`);
        allUsers.forEach((u, i) => {
            console.log(`   ${i+1}. ${u.email} - Hash: ${u.senha.substring(0, 30)}...`);
        });

        // 2. BUSCAR O ADMIN
        const admin = await User.findOne({ email: 'admin@creche.com' });
        if (!admin) {
            console.log('\n❌ ADMIN NÃO ENCONTRADO!');
            console.log('Criando agora...');
            
            const novo = new User({
                nome: 'Administrador',
                email: 'admin@creche.com',
                senha: 'admin123',
                tipo: 'admin',
                status: 'ativo'
            });
            await novo.save();
            console.log('✅ Admin criado!');
            console.log(`📧 Email: admin@creche.com`);
            console.log(`🔑 Senha: admin123`);
            console.log(`🔐 Hash: ${novo.senha}`);
        } else {
            console.log('\n👤 ADMIN ENCONTRADO:');
            console.log(`   Email: ${admin.email}`);
            console.log(`   Hash: ${admin.senha}`);
            console.log(`   Hash começa com $2a? ${admin.senha.startsWith('$2a') ? '✅ SIM' : '❌ NÃO'}`);
            
            // TESTAR SENHA
            const isValid = await bcrypt.compare('admin123', admin.senha);
            console.log(`   Senha "admin123" válida? ${isValid ? '✅ SIM' : '❌ NÃO'}`);
            
            if (!isValid) {
                console.log('\n🔄 Corrigindo senha...');
                const salt = await bcrypt.genSalt(10);
                admin.senha = await bcrypt.hash('admin123', salt);
                await admin.save();
                console.log('✅ Senha corrigida!');
                console.log(`   Novo hash: ${admin.senha}`);
                
                const test = await bcrypt.compare('admin123', admin.senha);
                console.log(`   Senha agora válida? ${test ? '✅ SIM' : '❌ NÃO'}`);
            }
        }

        console.log('\n📌 VERIFIQUE NO MONGODB COMPASS:');
        console.log('   Coleção: users');
        console.log('   Email: admin@creche.com');
        console.log('   A senha deve começar com $2a$');

    } catch (error) {
        console.error('❌ Erro:', error);
    } finally {
        await mongoose.disconnect();
    }
}

verificar();