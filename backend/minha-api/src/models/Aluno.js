const mongoose = require('mongoose');

const alunoSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true,
        trim: true
    },
    data_nascimento: {
        type: Date,
        required: true
    },
    turma: {
        type: String,
        default: 'Sem turma'
    },
    responsavel: {
        type: String,
        trim: true
    },
    contato: {
        type: String,
        trim: true
    },
    ativo: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('aluno', alunoSchema);