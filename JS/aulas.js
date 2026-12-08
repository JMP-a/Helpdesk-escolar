
const formularioAula = document.getElementById("form-aula");
const seletorTurma = document.getElementById("turma-aula");
const mensagemAulas = document.getElementById("mensagem-aulas");
const botaoExcluir = document.getElementById("excluir-aula");

let aulaEmEdicao = null;

async function carregarTurmas() {
    await window.aulasAutenticacao;

    if (!window.acessoAulasAutorizado) return;

    const { data: turmas, error } = await supabaseClient
        .from("turmas")
        .select("*")
        .order("ordem");

    if (error) {
        console.error(error);
        mensagemAulas.textContent = "Erro ao carregar turmas.";
        return;
    }

    seletorTurma.innerHTML =
        '<option value="">Selecione a turma</option>';

    turmas.forEach(turma => {
        const opcao = document.createElement("option");
        opcao.value = turma.id;
        opcao.textContent = turma.nome;
        seletorTurma.appendChild(opcao);
    });

    formularioAula.hidden = false;

    await carregarAulas();
}

async function buscarAula() {
    const turma = seletorTurma.value;
    const dia = document.getElementById("dia-aula").value;
    const numero = document.getElementById("numero-aula").value;

    if (!turma || !dia || !numero) return;

    const { data: aula, error } = await supabaseClient
        .from("aulas")
        .select("*")
        .eq("turma_id", Number(turma))
        .eq("dia_semana", Number(dia))
        .eq("numero_aula", Number(numero))
        .maybeSingle();

    if (error) {
        console.error(error);
        mensagemAulas.textContent = "Erro ao buscar aula.";
        return;
    }

    if (aula) {
        aulaEmEdicao = aula.id;
        botaoExcluir.hidden = false;

        document.getElementById("titulo-formulario").textContent = "Editar aula";
        document.getElementById("materia-aula").value = aula.materia;
        document.getElementById("professor-aula").value = aula.professor;
        document.getElementById("abreviacao-aula").value = aula.abreviacao;
        document.getElementById("inicio-aula").value = aula.horario_inicio || "";
        document.getElementById("fim-aula").value = aula.horario_fim || "";
    } else {
        aulaEmEdicao = null;
        botaoExcluir.hidden = true;

        document.getElementById("titulo-formulario").textContent = "Cadastrar aula";
        document.getElementById("materia-aula").value = "";
        document.getElementById("professor-aula").value = "";
        document.getElementById("abreviacao-aula").value = "";
        document.getElementById("inicio-aula").value = "";
        document.getElementById("fim-aula").value = "";
    }
}

seletorTurma.addEventListener("change", buscarAula);

botaoExcluir.addEventListener("click", async () => {
    if (aulaEmEdicao === null) return;

    if (!confirm("Deseja realmente excluir esta aula?")) return;

    const { error } = await supabaseClient
        .from("aulas")
        .delete()
        .eq("id", aulaEmEdicao);

    if (error) {
        console.error(error);
        mensagemAulas.textContent = "Erro ao excluir aula.";
        return;
    }

    aulaEmEdicao = null;
    botaoExcluir.hidden = true;
    formularioAula.reset();

    document.getElementById("titulo-formulario").textContent = "Cadastrar aula";
    mensagemAulas.textContent = "Aula excluída com sucesso!";
});

document.getElementById("dia-aula")
    .addEventListener("change", buscarAula);

document.getElementById("numero-aula")
    .addEventListener("change", buscarAula);

function editarAula(aula) {
    aulaEmEdicao = aula.id;

    document.getElementById("titulo-formulario").textContent = "Editar aula";

    seletorTurma.value = aula.turma_id;
    document.getElementById("dia-aula").value = aula.dia_semana;
    document.getElementById("numero-aula").value = aula.numero_aula;
    document.getElementById("materia-aula").value = aula.materia;
    document.getElementById("professor-aula").value = aula.professor;
    document.getElementById("abreviacao-aula").value = aula.abreviacao;
    document.getElementById("inicio-aula").value = aula.horario_inicio || "";
    document.getElementById("fim-aula").value = aula.horario_fim || "";

    formularioAula.scrollIntoView({ behavior: "smooth" });
}

formularioAula.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const dadosAula = {
        turma_id: Number(seletorTurma.value),
        dia_semana: Number(document.getElementById("dia-aula").value),
        numero_aula: Number(document.getElementById("numero-aula").value),
        materia: document.getElementById("materia-aula").value.trim(),
        professor: document.getElementById("professor-aula").value.trim(),
        abreviacao: document.getElementById("abreviacao-aula").value.trim(),
        horario_inicio: document.getElementById("inicio-aula").value || null,
        horario_fim: document.getElementById("fim-aula").value || null
    };

    let resultado;

    if (aulaEmEdicao !== null) {
        resultado = await supabaseClient
            .from("aulas")
            .update(dadosAula)
            .eq("id", aulaEmEdicao);
    } else {
        resultado = await supabaseClient
            .from("aulas")
            .insert(dadosAula);
    }

    if (resultado.error) {
        console.error(resultado.error);
        mensagemAulas.textContent =
            "Não foi possível salvar. Verifique se já existe uma aula nesse horário.";
        return;
    }

    mensagemAulas.textContent = aulaEmEdicao !== null
        ? "Aula atualizada com sucesso!"
        : "Aula cadastrada com sucesso!";

    aulaEmEdicao = null;

    mensagemAulas.textContent = "Aula salva com sucesso!";

    await buscarAula();
});

async function excluirAula(id) {
    if (!confirm("Deseja realmente excluir esta aula?")) return;

    const { error } = await supabaseClient
        .from("aulas")
        .delete()
        .eq("id", id);

    if (error) {
        console.error(error);
        mensagemAulas.textContent = "Não foi possível excluir a aula.";
        return;
    }

    mensagemAulas.textContent = "Aula excluída com sucesso!";

    await carregarAulas();
}

carregarTurmas();
