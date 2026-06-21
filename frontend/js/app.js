
async function carregarAlunos() {

   const response = await fetch('http://localhost:5000/api/alunos');
   
   const alunos = await response.json();

    const tbody = document.getElementById('alunosTable');

    if(!tbody) return;

    tbody.innerHTML = '';

    alunos.forEach(aluno => {

        tbody.innerHTML += `
            <tr>
                <td>${aluno.id}</td>
                <td>${aluno.nome}</td>
                <td>${aluno.turma}</td>
            </tr>
        `;
    });
}

window.onload = carregarAlunos;
