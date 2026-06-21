const mongoose = require('mongoose');

const educadorSchema = new mongoose.Schema({
    nome: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    funcao: {
        type: String,
        enum: ['Educador', 'Auxiliar', 'Coordenador', 'Administrador'],
        default: 'Educador'
    },
    especialidade: {
        type: String,
        trim: true
    },
    telefone: {
        type: String,
        trim: true
    },
    turmas: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Turma'
    }],
    ativo: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Educador', educadorSchema);