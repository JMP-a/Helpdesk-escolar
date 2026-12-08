
const listaTurmas = document.getElementById("lista-turmas");

const diasSemana = [
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira"
];

async function carregarTurmas() {
    await window.quadroAutenticacao;

    const { data: turmas, error: erroTurmas } = await supabaseClient
        .from("turmas")
        .select("*")
        .order("ordem");

    if (erroTurmas) {
        console.error(erroTurmas);
        listaTurmas.textContent = "Erro ao carregar turmas.";
        return;
    }

    const { data: aulas, error: erroAulas } = await supabaseClient
        .from("aulas")
        .select("*");

    if (erroAulas) {
        console.error(erroAulas);
        listaTurmas.textContent = "Erro ao carregar aulas.";
        return;
    }

    listaTurmas.innerHTML = "";

    turmas.forEach(turma => {
        criarQuadroTurma(turma, aulas);
    });

    if (window.tipoUsuario === "diretor") {
        const controles = document.getElementById("controles-diretor");

        const botaoEditar = document.createElement("a");
        botaoEditar.href = "aulas.html";
        botaoEditar.className = "botao-voltar";
        botaoEditar.setAttribute("aria-label", "Editar quadro");

        botaoEditar.innerHTML = `
        <svg viewBox="0 0 24 24" width="24" height="24"
            fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round">
            <path d="M12 20h9"/>
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4Z"/>
        </svg>
    `;

        controles.appendChild(botaoEditar);
    }
}

function criarQuadroTurma(turma, aulas) {
    const bloco = document.createElement("details");
    bloco.className = "bloco-turma";

    const titulo = document.createElement("summary");
    titulo.textContent = turma.nome;

    const tabela = document.createElement("table");
    tabela.className = "tabela-aulas";

    const cabecalho = document.createElement("tr");

    const colunaAula = document.createElement("th");
    colunaAula.textContent = "Aula";
    cabecalho.appendChild(colunaAula);

    diasSemana.forEach(dia => {
        const th = document.createElement("th");
        th.textContent = dia;
        cabecalho.appendChild(th);
    });

    tabela.appendChild(cabecalho);

    for (let numero = 1; numero <= 5; numero++) {
        const linha = document.createElement("tr");

        const numeroCelula = document.createElement("th");
        numeroCelula.textContent = `${numero}ª`;
        linha.appendChild(numeroCelula);

        for (let dia = 1; dia <= 5; dia++) {
            const celula = document.createElement("td");

            const aula = aulas.find(item =>
                item.turma_id === turma.id &&
                item.dia_semana === dia &&
                item.numero_aula === numero
            );

            const detalhes = document.createElement("details");
            const resumo = document.createElement("summary");

            resumo.textContent = aula
                ? aula.abreviacao
                : "—";

            detalhes.appendChild(resumo);

            const informacoes = document.createElement("div");

            if (aula) {
                const materia = document.createElement("p");
                materia.textContent = `Matéria: ${aula.materia}`;

                const professor = document.createElement("p");
                professor.textContent = `Professor: ${aula.professor}`;

                const horario = document.createElement("p");
                horario.textContent =
                    aula.horario_inicio && aula.horario_fim
                        ? `Horário: ${aula.horario_inicio.slice(0, 5)} às ${aula.horario_fim.slice(0, 5)}`
                        : "Horário não definido";

                informacoes.append(materia, professor, horario);
            } else {
                informacoes.textContent = "Nenhuma aula cadastrada.";
            }

            detalhes.appendChild(informacoes);
            celula.appendChild(detalhes);
            linha.appendChild(celula);
        }

        tabela.appendChild(linha);
    }

    bloco.append(titulo, tabela);
    listaTurmas.appendChild(bloco);
}

carregarTurmas();
