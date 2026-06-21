const mongoose = require("mongoose");

const frequenciaSchema = new mongoose.Schema(
    {
        aluno_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Aluno",
            required: true
        },

        data: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["presente", "ausente", "atraso"],
            required: true
        }
    },
    { timestamps: true }
);

// 🔥 EVITA ERRO DE RE-DECLARE
module.exports =
    mongoose.models.Frequencia ||
    mongoose.model("Frequencia", frequenciaSchema);