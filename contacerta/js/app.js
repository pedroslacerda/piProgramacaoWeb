
/* ========================================
   CONTACERTA - GERENCIADOR DE CONTAS
   JavaScript principal
======================================== */


/* ========================================
   1. ELEMENTOS DO HTML
======================================== */

const formConta = document.getElementById("formConta");

const nomeConta = document.getElementById("nomeConta");
const valorConta = document.getElementById("valorConta");
const vencimentoConta = document.getElementById("vencimentoConta");
const categoriaConta = document.getElementById("categoriaConta");
const statusConta = document.getElementById("statusConta");

const mesSelecionado = document.getElementById("mesSelecionado");

const listaContas = document.getElementById("listaContas");
const listaHistorico = document.getElementById("listaHistorico");
const proximosVencimentos = document.getElementById("proximosVencimentos");

const totalDespesas = document.getElementById("totalDespesas");
const totalPago = document.getElementById("totalPago");
const totalPendente = document.getElementById("totalPendente");
const totalVencido = document.getElementById("totalVencido");

const filtroCategoria = document.getElementById("filtroCategoria");
const filtroStatus = document.getElementById("filtroStatus");
const pesquisaConta = document.getElementById("pesquisaConta");


/* ========================================
   2. VARIÁVEIS DO SISTEMA
======================================== */

// Chave utilizada para salvar os dados no navegador.

const CHAVE_STORAGE = "contacerta_contas";

// Lista de contas cadastradas.

let contas = carregarContas();

// Identifica se estamos editando uma conta.

let contaEmEdicao = null;


/* ========================================
   3. FUNÇÕES AUXILIARES
======================================== */

// Retorna a data atual no formato YYYY-MM-DD.

function obterDataAtual() {
    const data = new Date();

    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}


// Retorna o mês atual no formato YYYY-MM.

function obterMesAtual() {
    return obterDataAtual().slice(0, 7);
}


// Formata um valor para moeda brasileira.

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


// Formata uma data para DD/MM/YYYY.

function formatarData(data) {
    if (!data) {
        return "-";
    }

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


// Escapa caracteres especiais antes de inserir texto no HTML.

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, function (caractere) {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return caracteres[caractere];
    });
}


// Verifica se uma conta está vencida.

function contaEstaVencida(conta) {
    return conta.status === "Pendente" &&
        conta.vencimento < obterDataAtual();
}


// Retorna o status visual da conta.

function obterStatusVisual(conta) {
    if (conta.status === "Pago") {
        return {
            texto: "Pago",
            classe: "pago"
        };
    }

    if (contaEstaVencida(conta)) {
        return {
            texto: "Vencido",
            classe: "vencido"
        };
    }

    return {
        texto: "Pendente",
        classe: "pendente"
    };
}


/* ========================================
   4. LOCALSTORAGE
======================================== */

// Carrega as contas salvas no navegador.

function carregarContas() {
    try {
        const dados = localStorage.getItem(CHAVE_STORAGE);

        if (!dados) {
            return [];
        }

        const contasSalvas = JSON.parse(dados);

        if (!Array.isArray(contasSalvas)) {
            return [];
        }

        // Ignora registros incompletos, que quebrariam a tela.

        return contasSalvas.filter(function (conta) {
            return conta &&
                typeof conta.nome === "string" &&
                typeof conta.vencimento === "string";
        });

    } catch (erro) {
        console.error("Erro ao carregar contas:", erro);

        return [];
    }
}


// Salva a lista de contas no navegador.

function salvarContas() {
    try {
        localStorage.setItem(
            CHAVE_STORAGE,
            JSON.stringify(contas)
        );

        return true;

    } catch (erro) {
        console.error("Erro ao salvar contas:", erro);

        alert("Não foi possível salvar os dados no navegador.");

        return false;
    }
}


/* ========================================
   5. FILTRO POR MÊS
======================================== */

// Retorna somente as contas do mês selecionado.

function obterContasDoMes() {
    const mes = mesSelecionado.value;

    if (!mes) {
        return contas;
    }

    return contas.filter(function (conta) {
        return conta.vencimento.startsWith(mes);
    });
}


/* ========================================
   6. DASHBOARD
======================================== */

// Atualiza os valores dos cards financeiros.

function atualizarDashboard() {
    const contasDoMes = obterContasDoMes();

    let despesas = 0;
    let pagas = 0;
    let pendentes = 0;
    let vencidas = 0;

    contasDoMes.forEach(function (conta) {
        const valor = Number(conta.valor);

        despesas += valor;

        if (conta.status === "Pago") {
            pagas += valor;
        } else {
            pendentes += valor;

            if (contaEstaVencida(conta)) {
                vencidas++;
            }
        }
    });

    totalDespesas.textContent = formatarMoeda(despesas);
    totalPago.textContent = formatarMoeda(pagas);
    totalPendente.textContent = formatarMoeda(pendentes);
    totalVencido.textContent = vencidas;
}


/* ========================================
   7. LISTAGEM DE CONTAS
======================================== */

// Exibe as contas cadastradas na tabela.

function renderizarContas() {
    const contasDoMes = obterContasDoMes();

    const categoria = filtroCategoria.value;
    const status = filtroStatus.value;
    const pesquisa = pesquisaConta.value.trim().toLowerCase();

    const contasFiltradas = contasDoMes.filter(function (conta) {
        const correspondeCategoria =
            categoria === "Todas" ||
            conta.categoria === categoria;

        const correspondeStatus =
            status === "Todas" ||
            (status === "Vencido"
                ? contaEstaVencida(conta)
                : conta.status === status &&
                    !(status === "Pendente" && contaEstaVencida(conta)));

        const correspondePesquisa =
            conta.nome.toLowerCase().includes(pesquisa);

        return correspondeCategoria &&
            correspondeStatus &&
            correspondePesquisa;
    });

    if (contasFiltradas.length === 0) {
        listaContas.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    Nenhuma conta encontrada.
                </td>
            </tr>
        `;

        return;
    }

    listaContas.innerHTML = contasFiltradas.map(function (conta) {
        const statusVisual = obterStatusVisual(conta);

        return `
            <tr>
                <td>
                    ${escaparHTML(conta.nome)}
                </td>

                <td>
                    ${escaparHTML(conta.categoria)}
                </td>

                <td>
                    ${formatarData(conta.vencimento)}
                </td>

                <td>
                    ${formatarMoeda(conta.valor)}
                </td>

                <td>
                    <span class="status ${statusVisual.classe}">
                        ${statusVisual.texto}
                    </span>
                </td>

                <td>
                    <button
                        type="button"
                        class="btn-secondary"
                        data-acao="editar"
                        data-id="${conta.id}"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn-secondary"
                        data-acao="alternar"
                        data-id="${conta.id}"
                    >
                        ${conta.status === "Pago" ? "Desfazer pagamento" : "Pagar"}
                    </button>

                    <button
                        type="button"
                        class="btn-secondary"
                        data-acao="excluir"
                        data-id="${conta.id}"
                    >
                        Excluir
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}


/* ========================================
   8. PRÓXIMOS VENCIMENTOS
======================================== */

// Mostra contas pendentes que vencem nos próximos 7 dias.

function renderizarProximosVencimentos() {
    const hoje = obterDataAtual();

    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() + 7);

    const limiteAno = dataLimite.getFullYear();
    const limiteMes = String(dataLimite.getMonth() + 1).padStart(2, "0");
    const limiteDia = String(dataLimite.getDate()).padStart(2, "0");

    const limite = `${limiteAno}-${limiteMes}-${limiteDia}`;

    // Usa todas as contas: os 7 dias podem avançar para o mês seguinte.

    const contasProximas = contas
        .filter(function (conta) {
            return conta.status === "Pendente" &&
                conta.vencimento >= hoje &&
                conta.vencimento <= limite;
        })
        .sort(function (a, b) {
            return a.vencimento.localeCompare(b.vencimento);
        });

    if (contasProximas.length === 0) {
        proximosVencimentos.innerHTML = `
            <p class="empty-message">
                Nenhuma conta próxima do vencimento.
            </p>
        `;

        return;
    }

    proximosVencimentos.innerHTML = contasProximas.map(function (conta) {
        return `
            <div class="upcoming-item">
                <strong>
                    ${escaparHTML(conta.nome)}
                </strong>

                <span>
                    ${formatarData(conta.vencimento)}
                </span>

                <span>
                    ${formatarMoeda(conta.valor)}
                </span>
            </div>
        `;
    }).join("");
}


/* ========================================
   9. HISTÓRICO DE PAGAMENTOS
======================================== */

// Exibe as contas pagas.

function renderizarHistorico() {
    const contasPagas = obterContasDoMes()
        .filter(function (conta) {
            return conta.status === "Pago";
        })
        .sort(function (a, b) {
            return b.vencimento.localeCompare(a.vencimento);
        });

    if (contasPagas.length === 0) {
        listaHistorico.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    Nenhum pagamento registrado.
                </td>
            </tr>
        `;

        return;
    }

    listaHistorico.innerHTML = contasPagas.map(function (conta) {
        return `
            <tr>
                <td>
                    ${escaparHTML(conta.nome)}
                </td>

                <td>
                    ${escaparHTML(conta.categoria)}
                </td>

                <td>
                    ${formatarData(conta.vencimento)}
                </td>

                <td>
                    ${formatarMoeda(conta.valor)}
                </td>

                <td>
                    <span class="status pago">
                        Pago
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}


/* ========================================
   10. ATUALIZAR O SISTEMA
======================================== */

// Atualiza todas as partes da interface.

function atualizarInterface() {
    atualizarDashboard();

    renderizarContas();

    renderizarProximosVencimentos();

    renderizarHistorico();
}


/* ========================================
   11. CADASTRAR CONTA
======================================== */

// Evento executado quando o formulário é enviado.

formConta.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const nome = nomeConta.value.trim();
    const valor = Number(valorConta.value);
    const vencimento = vencimentoConta.value;
    const categoria = categoriaConta.value;
    const status = statusConta.value;

    // Validação dos campos.

    if (!nome || !vencimento || !categoria) {
        alert("Preencha todos os campos.");

        return;
    }

    if (!Number.isFinite(valor) || valor <= 0) {
        alert("Informe um valor válido para a conta.");

        return;
    }

    // Se estiver editando, atualiza a conta existente.

    if (contaEmEdicao !== null) {
        const conta = contas.find(function (item) {
            return item.id === contaEmEdicao;
        });

        if (conta) {
            conta.nome = nome;
            conta.valor = valor;
            conta.vencimento = vencimento;
            conta.categoria = categoria;
            conta.status = status;
        }

    } else {
        // Cria uma nova conta.

        const novaConta = {
            id: Date.now().toString(),

            nome: nome,

            valor: valor,

            vencimento: vencimento,

            categoria: categoria,

            status: status
        };

        contas.push(novaConta);
    }

    const salvou = salvarContas();

    formConta.reset();

    // Mostra o mês da conta salva, para ela não "sumir" da lista.

    mesSelecionado.value = vencimento.slice(0, 7);

    atualizarInterface();

    if (salvou) {
        alert("Conta salva com sucesso!");
    }
});


// "Limpar" (ou formConta.reset()) também encerra a edição.

formConta.addEventListener("reset", function () {
    contaEmEdicao = null;

    formConta.querySelector("button[type='submit']").textContent =
        "Cadastrar conta";
});


/* ========================================
   12. EDITAR CONTA
======================================== */

// Preenche o formulário com os dados da conta.

function editarConta(id) {
    const conta = contas.find(function (item) {
        return item.id === id;
    });

    if (!conta) {
        return;
    }

    contaEmEdicao = id;

    nomeConta.value = conta.nome;
    valorConta.value = conta.valor;
    vencimentoConta.value = conta.vencimento;
    categoriaConta.value = conta.categoria;
    statusConta.value = conta.status;

    formConta.querySelector("button[type='submit']").textContent =
        "Salvar alterações";

    document.getElementById("cadastro").scrollIntoView({
        behavior: "smooth"
    });
}


/* ========================================
   13. EXCLUIR CONTA
======================================== */

// Remove uma conta da lista.

function excluirConta(id) {
    const conta = contas.find(function (item) {
        return item.id === id;
    });

    if (!conta) {
        return;
    }

    const confirmacao = confirm(
        `Deseja realmente excluir a conta "${conta.nome}"?`
    );

    if (!confirmacao) {
        return;
    }

    contas = contas.filter(function (item) {
        return item.id !== id;
    });

    if (contaEmEdicao === id) {
        formConta.reset();
    }

    salvarContas();

    atualizarInterface();
}


/* ========================================
   14. MARCAR COMO PAGA
======================================== */

// Alterna entre Pago e Pendente.

function alternarPagamento(id) {
    const conta = contas.find(function (item) {
        return item.id === id;
    });

    if (!conta) {
        return;
    }

    if (conta.status === "Pago") {
        conta.status = "Pendente";
    } else {
        conta.status = "Pago";
    }

    // Evita que uma edição aberta desfaça a mudança ao ser salva.

    if (contaEmEdicao === id) {
        statusConta.value = conta.status;
    }

    salvarContas();

    atualizarInterface();
}


/* ========================================
   15. AÇÕES DA TABELA
======================================== */

// Identifica qual botão foi clicado na tabela.

listaContas.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button[data-acao]");

    if (!botao) {
        return;
    }

    const acao = botao.dataset.acao;
    const id = botao.dataset.id;

    if (acao === "editar") {
        editarConta(id);
    }

    if (acao === "excluir") {
        excluirConta(id);
    }

    if (acao === "alternar") {
        alternarPagamento(id);
    }
});


/* ========================================
   16. FILTROS
======================================== */

// Atualiza a tabela quando a categoria muda.

filtroCategoria.addEventListener("change", function () {
    renderizarContas();
});


// Atualiza a tabela quando o status muda.

filtroStatus.addEventListener("change", function () {
    renderizarContas();
});


// Pesquisa contas pelo nome.

pesquisaConta.addEventListener("input", function () {
    renderizarContas();
});


// Atualiza o sistema quando o mês muda.

mesSelecionado.addEventListener("change", function () {
    atualizarInterface();
});


/* ========================================
   MENU ATIVO
======================================== */

// Destaca no menu o item clicado.

const linksMenu = document.querySelectorAll(".nav-link");

linksMenu.forEach(function (link) {
    link.addEventListener("click", function () {
        linksMenu.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});


/* ========================================
   17. INICIALIZAÇÃO
======================================== */

// Define o mês atual no seletor.

mesSelecionado.value = obterMesAtual();

// Atualiza a interface ao abrir o sistema.

atualizarInterface();