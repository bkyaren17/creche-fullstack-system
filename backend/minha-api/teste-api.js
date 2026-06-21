const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
app.use(express.json());

// Rota de teste SEM autenticação
app.post('/teste-login', async (req, res) => {
    const { email, senha } = req.body;
    
    try {
        console.log('🔍 Testando login para:', email);
        
        // Conectar ao MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Conectado ao MongoDB');
        
        // Buscar usuário direto na coleção
        const db = mongoose.connection.db;
        const collection = db.collection('users');
        const user = await collection.findOne({ email });
        
        if (!user) {
            console.log('❌ Usuário não encontrado');
            return res.json({ message: 'Usuário não encontrado' });
        }
        
        console.log('✅ Usuário encontrado:', user.email);
        console.log('📌 Hash salvo:', user.senha);
        
        // Testar a senha
        const isValid = await bcrypt.compare(senha, user.senha);
        console.log(`📌 Senha válida? ${isValid ? 'SIM' : 'NÃO'}`);
        
        if (!isValid) {
            console.log('🔄 Senha inválida! Corrigindo...');
            const salt = await bcrypt.genSalt(10);
            const newHash = await bcrypt.hash('admin123', salt);
            
            await collection.updateOne(
                { email },
                { $set: { senha: newHash } }
            );
            
            console.log('✅ Senha corrigida!');
            console.log('📌 Novo hash:', newHash);
            
            // Testar novamente
            const retest = await bcrypt.compare(senha, newHash);
            console.log(`📌 Nova senha válida? ${retest ? 'SIM' : 'NÃO'}`);
            
            return res.json({ 
                message: 'Senha corrigida! Tente novamente.',
                novo_hash: newHash
            });
        }
        
        await mongoose.disconnect();
        res.json({ message: 'Login válido!', user });
        
    } catch (error) {
        console.error('❌ Erro:', error);
        res.json({ error: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor de teste rodando na porta ${PORT}`);
    console.log(`📌 POST http://localhost:${PORT}/teste-login`);
});