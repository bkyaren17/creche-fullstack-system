require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

/* =========================
   MIDDLEWARES
========================= */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================
   ROTAS
========================= */

// ⚠️ Ajusta os caminhos conforme tua estrutura real

const authroutes = require('./src/routes/auth.routes');
const adminroutes = require('./src/routes/admin.routes');
const alunoroutes = require('./src/routes/aluno.routes');
const frequenciaroutes = require('./src/routes/frequencia.routes');

// uso das rotas
app.use('/api/auth', authroutes);
app.use('/api/admin', adminroutes);
app.use('/api/alunos', alunoroutes);
app.use('/api/frequencia', frequenciaroutes);

/* =========================
   ROTA BASE
========================= */
app.get('/', (req, res) => {
    res.json({
        message: 'API Creche FullStack funcionando 🚀'
    });
});

/* =========================
   TRATAMENTO DE ERROS
========================= */
app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
});

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});