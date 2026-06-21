const mongoose = require('mongoose');

const turmaSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: [true, 'Nome da turma é obrigatório'],
        trim: true,
        unique: true
    },
    descricao: {
        type: String,
        trim: true
    },
    educador: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Educador'
    },
    alunos: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Aluno'
    }],
    capacidade: {
        type: Number,
        default: 20
    },
    sala: {
        type: String,
        trim: true
    },
    horario: {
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

module.exports = mongoose.model('Turma', turmaSchema);