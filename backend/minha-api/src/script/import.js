const mongoose = require('mongoose');
const mysql = require('mysql2/promise');

const Aluno = require('./models/Aluno');

async function migrate() {
  const sql = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'creche_system'
  });

  const [rows] = await sql.query("SELECT * FROM alunos");

  for (let r of rows) {
    await Aluno.create({
      nome: r.nome,
      data_nascimento: r.data_nascimento,
      genero: r.genero,
      turma_id: r.turma_id,
      responsavel_id: r.responsavel_id,
      foto: r.foto,
      endereco: r.endereco,
      observacoes: r.observacoes,
      status: r.status
    });
  }

  console.log("Migração concluída!");
  process.exit();
}

mongoose.connect("mongodb://127.0.0.1:27017/creche")
  .then(migrate);