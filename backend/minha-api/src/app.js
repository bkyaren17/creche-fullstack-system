const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// AUTH
app.use('/api/auth', require('./routes/auth.routes'));

// ADMIN
app.use('/api/admin', require('./routes/admin.routes'));

// ALUNOS
app.use('/api/alunos', require('./routes/aluno.routes'));

// FREQUENCIA
app.use('/api/frequencias', require('./routes/frequencia.routes'));

//financas
app.use('/api/financeiro', require('./routes/pagamento.routes'));

// RESPONSÁVEL
app.use('/api/responsavel', require('./routes/responsavel.routes'));




app.get('/', (req, res) => {
    res.send('API da Creche funcionando!');
});
module.exports = app;