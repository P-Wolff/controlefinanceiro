const themeSelector = document.getElementById("themeSelector");

themeSelector.addEventListener("change", () => {
    document.body.className = themeSelector.value;
    localStorage.setItem("tema", themeSelector.value);
});

const temaSalvo = localStorage.getItem("tema") || "dark";
document.body.className = temaSalvo;
themeSelector.value = temaSalvo;

const coresCategoria = {
    Alimentação: "#f87171",
    Transporte: "#60a5fa",
    Lazer: "#854096ff",
    Moradia: "#fbbf24",
    Saúde: "#00cf23ff",
    Outros: "#94a3b8"
};

function corCategoria(nome) {
    return coresCategoria[nome] ||
           coresCategoria[nome.toUpperCase()] ||
           coresCategoria[nome.toLowerCase()] ||
           "#6366f1"; // fallback bonito
}

/***********************
 * DADOS
 ***********************/
let movimentos = [];
let mesesFechados = [];
let mesFechado = false;
let metaAtual = { tipo: null, valor: 0 };
let metaGuardado = { tipo: null, valor: 0 };
let metas = [];

/***********************
 * DATA / FILTRO
 ***********************/
const hoje = new Date();
let mesSelecionado = hoje.getMonth();
let anoSelecionado = hoje.getFullYear();

/***********************
 * ELEMENTOS
 ***********************/
const form = document.getElementById("form");

const entradasEl = document.getElementById("entradas");
const saidasEl = document.getElementById("saidas");
const saldoEl = document.getElementById("saldo");

const categoriaEl = document.getElementById("categoria");
const descricaoEl = document.getElementById("descricao");
const valorEl = document.getElementById("valor");
const tipoEl = document.getElementById("tipo");

const listaEl = document.getElementById("lista");
const btnFecharMes = document.getElementById("btn-fecharmes");

const filtroMesEl = document.getElementById("filtro-mes");
const filtroAnoEl = document.getElementById("filtro-ano");

const bunnyImg = document.getElementById("mascote-img");
//const bunnyHumor = document.getElementById("mascote-humor");

/* META */
const metaTipoEl = document.getElementById("meta-tipo");
const metaValorEl = document.getElementById("meta-valor");
const metaAtualEl = document.getElementById("meta-atual");
const metaGuardlEl = document.getElementById("meta-guardado");
const metaInfoEl = document.getElementById("meta-info");
const btnSalvarMeta = document.getElementById("btn-salvar-meta");
const btnLimparMeta = document.getElementById("btn-limpar-meta");

/***********************
 * STORAGE
 ***********************/
function salvarStorage() {
    localStorage.setItem("movimentos", JSON.stringify(movimentos));
    localStorage.setItem("mesesFechados", JSON.stringify(mesesFechados));
    localStorage.setItem("metaAtual", JSON.stringify(metaAtual));
}

function carregarStorage() {
    movimentos = JSON.parse(localStorage.getItem("movimentos")) || [];
    mesesFechados = JSON.parse(localStorage.getItem("mesesFechados")) || [];
    metaAtual = JSON.parse(localStorage.getItem("metaAtual")) || { tipo: null, valor: 0 };
}

/***********************
 * META
 ***********************/
btnSalvarMeta.addEventListener("click", () => {
    metaAtual = {
        tipo: metaTipoEl.value,
        valor: Number(metaValorEl.value),
        mes: mesSelecionado,
        ano: anoSelecionado
    };

    salvarStorage();
    atualizarMeta();
    alert("Meta salva!");
});

btnLimparMeta.addEventListener("click", () => {
    metaAtual = { tipo: null, valor: 0 };
    metaGuardado = { tipo: null, valor: 0 };

    salvarStorage();
    atualizarMeta();
});

function atualizarMeta() {
    if (!metaAtual || metaAtual.valor === 0) {
        metaAtualEl.textContent = "R$ 0.00";
        metaGuardlEl.textContent = "R$ 0.00";
        return;
    }

    metaAtualEl.textContent = `R$ ${metaAtual.valor.toFixed(2)}`;
}

function atualizarMetaGuardado() {
    const totalGuardado = mesesFechados.reduce(
        (total, m) => total + (m.valorGuardado || 0),
        0
    );

    metaGuardlEl.textContent = `R$ ${totalGuardado.toFixed(2)}`;
}

function atualizarResumo() {
    const lista = movimentosFiltrados();

    const entradas = lista
        .filter(m => m.tipo === "ENTRADA")
        .reduce((t, m) => t + m.valor, 0);

    const saidas = lista
        .filter(m => m.tipo === "SAIDA")
        .reduce((t, m) => t + m.valor, 0);

    entradasEl.textContent = `R$ ${entradas.toFixed(2)}`;
    saidasEl.textContent = `R$ ${saidas.toFixed(2)}`;
    saldoEl.textContent = `R$ ${(entradas - saidas).toFixed(2)}`;
}

/***********************
 * STATUS DO MÊS
 ***********************/
function verificarMesFechado() {
    mesFechado = mesesFechados.some(
        m => m.mes === mesSelecionado && m.ano === anoSelecionado
    );
    btnFecharMes.textContent = mesFechado ? "Abrir mês" : "Fechar mês";
}

/***********************
 * FORM
 ***********************/
form.addEventListener("submit", e => {
    e.preventDefault();
    verificarMesFechado();

    if (mesFechado) {
        alert("Este mês está fechado!");
        return;
    }

    movimentos.push({
        categoria: categoriaEl.value,
        descricao: descricaoEl.value,
        valor: Number(valorEl.value),
        tipo: tipoEl.value,
        mes: Number(mesSelecionado),  
        ano: Number(anoSelecionado)  
    });

    salvarStorage();
    atualizarTudo();
    form.reset();
});

/***********************
 * FILTRO DE DADOS
 ***********************/
function movimentosFiltrados() {
    return movimentos.filter(m =>
        Number(m.mes) === Number(mesSelecionado) &&
        Number(m.ano) === Number(anoSelecionado)
    );
}

/***********************
 * TABELA
 ***********************/
function renderizarTabela() {
    const lista = movimentosFiltrados();
    listaEl.innerHTML = "";

    lista.forEach((m, i) => {
        listaEl.innerHTML += `
        <tr>
            <td>${m.categoria}</td>
            <td>${m.descricao}</td>
            <td>${m.tipo}</td>
            <td>R$ ${m.valor.toFixed(2)}</td>
            <td><button onclick="excluirItem(${i})">🗑</button></td>
        </tr>`;
    });
}

function excluirItem(index) {
    verificarMesFechado();
    if (mesFechado) return alert("Mês fechado!");

    const lista = movimentosFiltrados();
    const item = lista[index];
    movimentos.splice(movimentos.indexOf(item), 1);

    salvarStorage();
    atualizarTudo();
}

/***********************
 * RESUMO + COELHO
 ***********************/
function atualizarCoelhoPorEstado() {
    console.log("🐰 atualizarCoelhoPorEstado EXECUTOU");

    const lista = movimentosFiltrados();
    console.log("🐰 movimentos filtrados:", lista);

    const entradas = lista
        .filter(m => m.tipo === "ENTRADA")
        .reduce((t, m) => t + m.valor, 0);

    const saidas = lista
        .filter(m => m.tipo === "SAIDA")
        .reduce((t, m) => t + m.valor, 0);

    const saldo = entradas - saidas;

    // prioridade 1: meta
    if (metaAtual && metaAtual.valor > 0) {
        const perc = (saldo / metaAtual.valor) * 100;

        if (perc >= 100) return setCoelho("amused");
        if (perc >= 70) return setCoelho("happy");
        if (perc >= 40) return setCoelho("thoughtful",);
        return setCoelho("embarrassed");
    }

    // prioridade 2: saldo simples
    if (saldo > 0) return setCoelho("happy");
    if (saldo === 0) return setCoelho("thoughtful");
    return setCoelho("angry");
}

function setCoelho(img) {
    if (!bunnyImg) return; 

    bunnyImg.src = `images/bunny_${img}.png`;
    //bunnyHumor.textContent = texto;
}


/********************************************************
 * COELHO - FINAL DO MÊS (COM META)
 ********************************************************/
function avaliarHumorFinal(saldo) {
    if (!metaAtual || metaAtual.valor <= 0){    
        atualizarCoelhoPorEstado();
        return;
    }

    const percentual = (saldo / metaAtual.valor) * 100;

    if (percentual >= 70) setCoelho("amused");
    else if (percentual >= 55) setCoelho("happy");
    else if (percentual >= 35) setCoelho("astonished");
    else setCoelho("embarrassed");
}

/***********************
 * FECHAR / ABRIR MÊS
 ***********************/
btnFecharMes.addEventListener("click", () => {
    verificarMesFechado();

    if (!mesFechado) {
        const saldo = atualizarCoelhoPorEstado();
        const valorGuardado = Number(prompt("Quanto você guardou?")) || 0;

        mesesFechados.push({
            mes: mesSelecionado,
            ano: anoSelecionado,
            valorGuardado
        });
    } else {
        mesesFechados = mesesFechados.filter(
            m => !(m.mes === mesSelecionado && m.ano === anoSelecionado)
        );
    }

    salvarStorage();
    verificarMesFechado();
    atualizarTudo();
});

/***********************
 * FILTROS VISUAIS
 ***********************/
const meses = [
    "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
    "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
];

function renderizarFiltroMes() {
    filtroMesEl.innerHTML = "";
    meses.forEach((nome, i) => {
        const li = document.createElement("li");
        li.textContent = nome;
        if (i === mesSelecionado) li.style.fontWeight = "bold";
        li.onclick = () => {
            mesSelecionado = i;
            verificarMesFechado();
            atualizarTudo();
            renderizarFiltroMes();
        };
        filtroMesEl.appendChild(li);
    });
}

function renderizarFiltroAno() {
    filtroAnoEl.innerHTML = "";
    const atual = new Date().getFullYear();

    for (let ano = atual - 2; ano <= atual + 1; ano++) {
        const li = document.createElement("li");
        li.textContent = ano;
        if (ano === anoSelecionado) li.style.fontWeight = "bold";
        li.onclick = () => {
            anoSelecionado = ano;
            verificarMesFechado();
            atualizarTudo();
            renderizarFiltroAno();
        };
        filtroAnoEl.appendChild(li);
    }
}

/***********************
 * GRÁFICOS
 ***********************/
let graficoMensal, pizzaMensal, pizzaAnual;
let graficoCategoria = {};

function atualizarGraficos() {
    renderizarGraficoMensal();
    renderizarPizzaMensal();
    renderizarPizzaAnual();
}

function renderizarGraficoMensal() {

    const mesesResumo = Array.from({ length: 12 }, () => ({
        entradas: 0,
        saidas: 0
    }));

    movimentos.forEach(m => {
        const anoMov = Number(m.ano);
        const mesMov = Number(m.mes);

        if (anoMov === anoSelecionado) {
            if (m.tipo === "ENTRADA") {
                mesesResumo[mesMov].entradas += Number(m.valor);
            }
            if (m.tipo === "SAIDA") {
                mesesResumo[mesMov].saidas += Number(m.valor);
            }
        }
    });

    if (graficoMensal) graficoMensal.destroy();

    const ctx = document.getElementById("graficoMensal").getContext("2d");

    graficoMensal = new Chart(ctx, {
        type: "bar",
        data: {
            labels: meses,
            datasets: [
                {
                    label: "Entradas",
                    data: mesesResumo.map(m => m.entradas),
                    backgroundColor: "#60a5fa",
                    borderRadius: 8
                },
                {
                    label: "Saídas",
                    data: mesesResumo.map(m => m.saidas),
                    backgroundColor: "#f472b6",
                    borderRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#374151",
                        font: { weight: "600" }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: "#6b7280" }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#6b7280" },
                    grid: { color: "#e5e7eb" }
                }
            }
        }
    });
}

function renderizarPizzaMensal() {
    const ctx = getCanvas("pizzaMensal");
    if (!ctx) return;

    const dados = {};

    movimentosFiltrados().forEach(m => {
        if (m.tipo === "SAIDA") {
            dados[m.categoria] = (dados[m.categoria] || 0) + m.valor;
        }
    });

    if (pizzaMensal) pizzaMensal.destroy();

    const labels = Object.keys(dados);
    const valores = Object.values(dados);

    if (labels.length === 0) {
        labels.push("Sem despesas");
        valores.push(1);
    }

    pizzaMensal = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels,
            datasets: [{
                data: valores,
                backgroundColor: labels.map
                    (c => corCategoria(c)
                )
            }]
        },
        options: {
            cutout: "65%",
            plugins: {
                legend: { position: "right" }
            }
        }
    });
}

function renderizarPizzaAnual() {
    const ctx = getCanvas("pizzaAnual");
    if (!ctx) return;

    const dados = despesasPorCategoriaAno();

    if (pizzaAnual) pizzaAnual.destroy();

    const labels = Object.keys(dados);
    const valores = Object.values(dados);

    if (labels.length === 0) {
        labels.push("Sem despesas");
        valores.push(1);
    }

    pizzaAnual = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels,
            datasets: [{
                data: valores,
                backgroundColor: labels.map(
                    c => corCategoria(c)
                )
            }]
        },
        options: {
            cutout: "70%",
            plugins: {
                legend: { position: "right" }
            }
        }
    });
}

function getCanvas(id) {
    const el = document.getElementById(id);
    return el ? el.getContext("2d") : null;
}

function renderizarGraficosCategoriasAnual() {
    const container = document.getElementById("graficos-categorias");
    container.innerHTML = "";

    Object.values(graficoCategoria).forEach(g => g.destroy());
    graficoCategoria = {};

    const dados = despesasPorCategoriaAno();
    const totalGeral = Object.values(dados).reduce((a, b) => a + b, 0);

    Object.entries(dados).forEach(([categoria, valor]) => {
        const percentual = totalGeral
            ? Math.round((valor / totalGeral) * 100)
            : 0;

        const box = document.createElement("div");
        box.className = "categoria-box";

        const canvas = document.createElement("canvas");
        canvas.width = 90;
        canvas.height = 90;

        const label = document.createElement("div");
        label.className = "categoria-label";
        label.innerHTML = `
            <strong>${percentual}%</strong>
            <span>${categoria}</span>
        `;

        box.appendChild(canvas);
        box.appendChild(label);
        container.appendChild(box);

        graficoCategoria[categoria] = new Chart(canvas, {
            type: "doughnut",
            data: {
                datasets: [{
                    data: [percentual, 100 - percentual],
                    backgroundColor: [
                        coresCategoria[categoria] || "#94a3b8",
                        "#1f2937"
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: "70%",
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                }
            }
        });
    });
}

function despesasPorCategoriaAno() {
    const dados = {};

    movimentos.forEach(m => {
        const anoMov = Number(m.ano);

        if (m.tipo === "SAIDA" && anoMov === anoSelecionado) {
            dados[m.categoria] = (dados[m.categoria] || 0) + Number(m.valor);
        }
    });

    return dados;
}

function renderizarListaCategorias(dados) {
    const ul = document.getElementById("lista-categorias");
    ul.innerHTML = "";

    Object.entries(dados).forEach(([categoria, valor]) => {
        const li = document.createElement("li");
        li.textContent = `${categoria}: R$ ${valor.toFixed(2)}`;
        ul.appendChild(li);
    });
}

/********************************************************
 * DETALHAMENTO DE DESPESAS (POR CATEGORIA + DESCRIÇÃO)
 ********************************************************/
function gerarDetalhamentoPorCategoria(registros) {
    const resultado = {};

    registros.forEach(item => {
        // só SAÍDAS entram no detalhamento
        if (item.tipo !== "SAIDA") return;

        const categoria = item.categoria;
        const descricao = item.descricao;
        const valor = Number(item.valor) || 0;

        if (!resultado[categoria]) {
            resultado[categoria] = {};
        }

        if (!resultado[categoria][descricao]) {
            resultado[categoria][descricao] = 0;
        }

        resultado[categoria][descricao] += valor;
    });

    return resultado;
}

/* ordena descrições da maior para a menor (visual bonito) */
function ordenarDescricoesPorValor(objCategoria) {
    return Object.entries(objCategoria)
        .sort((a, b) => b[1] - a[1]);
}

/* dados prontos considerando filtros atuais */
function obterDetalhamentoAtual() {
    const registros = movimentosFiltrados();
    return gerarDetalhamentoPorCategoria(registros);
}

/*****************************************
 * DETALHAMENTO DE DESPESAS
 *****************************************/
let categoriaDetalheSelecionada = "TODOS";

function renderizarDetalhamentoDespesas() {
    const listaEl = document.getElementById("lista-detalhamento");
    const filtrosEl = document.getElementById("filtros-detalhamento");

    if (!listaEl || !filtrosEl) return;

    const despesas = movimentosFiltrados()
        .filter(m => m.tipo === "SAIDA");

    listaEl.innerHTML = "";
    filtrosEl.innerHTML = "";

    if (despesas.length === 0) {
        filtrosEl.innerHTML = "<p style='opacity:.6; text-aling:center'>Nenhuma despesa no período</p>";
        return;
    }

    /* ===============================
       FILTROS DE CATEGORIA
    =============================== */
    const categorias = [...new Set(despesas.map(d => d.categoria))];

    ["TODOS", ...categorias].forEach(cat => {
        const btn = document.createElement("div");
        btn.className = "detalhamento-filtro";

        if (cat === categoriaDetalheSelecionada) {
            btn.classList.add("ativo");
        }

        btn.textContent = cat;
        btn.onclick = () => {
            categoriaDetalheSelecionada = cat;
            renderizarDetalhamentoDespesas();
        };

        filtrosEl.appendChild(btn);
    });

    /* =========================
       FILTRA DESPESAS
    ========================= */
    const despesasFiltradas =
        categoriaDetalheSelecionada === "TODOS"
            ? despesas
            : despesas.filter(d => d.categoria === categoriaDetalheSelecionada);

    
    // Agrupa por categoria + descrição    
    const agrupado = {};

    despesasFiltradas.forEach(d => {
        if (
            categoriaDetalheSelecionada !== "TODOS" &&
            d.categoria !== categoriaDetalheSelecionada
        ) return;
    
        const chave = `${d.categoria}||${d.descricao}`;
        agrupado[chave] = (agrupado[chave] || 0) + d.valor;
    });
    const valores = Object.values(agrupado);
    const maiorValor = Math.max(...valores);


    Object.entries(agrupado).forEach(([chave, valor]) => {
        const [categoria, descricao] = chave.split("||");
        const largura = (valor / maiorValor) * 100;

        const item = document.createElement("div");
        item.className = "detalhamento-item";

        item.innerHTML = `
            <span>${descricao}</span>

            <div class="barra-container">
                <div class="barra" 
                     style="width:${largura}%;
                            background:${corCategoria(categoria)}">
                </div>
            </div>

            <div class="valor">R$ ${valor.toFixed(2)}</div>

        `;

        listaEl.appendChild(item);
    });
}

/*****************************************
 * BOTÃO RESETA TODO REGISTRO
 *****************************************/
const btnResetarTudo = document.getElementById("btn-resetar-tudo");

btnResetarTudo.addEventListener("click", () => {
    if (!confirm("Isso vai apagar TODOS os dados. Deseja continuar?")) return;

    // limpa storage
    localStorage.clear();

    // reseta variáveis
    movimentos = [];
    mesesFechados = [];
    metaAtual = { tipo: null, valor: 0 };
    metaGuardado = { tipo: null, valor: 0 };
    metas = [];

    // reseta seleção de data
    const hoje = new Date();
    mesSelecionado = hoje.getMonth();
    anoSelecionado = hoje.getFullYear();

    atualizarTudo();
    alert("Sistema resetado com sucesso!");
});

/***********************
 * ATUALIZA GERAL
 ***********************/
function atualizarTudo() {
    renderizarTabela();
    atualizarCoelhoPorEstado(); 
    atualizarResumo();

    atualizarMeta(); 
    atualizarMetaGuardado(); 
    atualizarGraficos();
    renderizarGraficosCategoriasAnual();
    renderizarDetalhamentoDespesas();

    const detalhamento = obterDetalhamentoAtual();
    console.log("Detalhamento:", detalhamento);

}

/***********************
 * INIT
 ***********************/
carregarStorage();
atualizarMeta();
atualizarMetaGuardado();
verificarMesFechado();
renderizarFiltroMes();
renderizarFiltroAno();
atualizarTudo();


setTimeout(() => {
    setCoelho("happy", "TESTE");
    console.log("IMG:", bunnyImg);
    //console.log("HUMOR:", bunnyHumor);
}, 1000);
