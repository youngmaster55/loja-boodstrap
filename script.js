
const API = "https://api.artic.edu/api/v1";

// Elementos da página
const formulario = document.querySelector("#formPesquisa");
const campoPesquisa = document.querySelector("#campoPesquisa");
const listaObras = document.querySelector("#listaObras");
const mensagem = document.querySelector("#mensagem");
const quantidade = document.querySelector("#quantidade");
const botaoPesquisar = document.querySelector("#botaoPesquisar");

const areaDetalhes = document.querySelector("#areaDetalhes");
const conteudoDetalhes = document.querySelector("#conteudoDetalhes");
const fecharDetalhes = document.querySelector("#fecharDetalhes");

// Informações que queremos receber da API
const campos = [
    "id",
    "title",
    "artist_title",
    "artist_display",
    "date_display",
    "image_id",
    "medium_display",
    "dimensions",
    "description",
    "place_of_origin",
    "credit_line",
    "style_title",
    "classification_title"
].join(",");


// Protege os textos recebidos da API
function protegerTexto(texto) {

    return String(texto || "").replace(/[&<>"']/g, function(letra) {

        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[letra];

    });

}


// Cria o endereço da imagem
function pegarImagem(obra) {

    if (!obra.image_id) {
        return "";
    }

    return "https://www.artic.edu/iiif/2/" +
        encodeURIComponent(obra.image_id) +
        "/full/843,/0/default.jpg";

}


// Mostra mensagens na página
function mostrarMensagem(texto, tipo) {

    mensagem.innerHTML = `
        <div class="alert alert-${tipo}">
            ${protegerTexto(texto)}
        </div>
    `;

}


// Pesquisa as obras
async function pesquisarObras(termo) {

    if (!termo.trim()) {
        mostrarMensagem("Digite algo para pesquisar.", "warning");
        return;
    }

    listaObras.innerHTML = "";
    quantidade.textContent = "";
    areaDetalhes.hidden = true;

    mostrarMensagem("Buscando obras no acervo...", "info");

    botaoPesquisar.disabled = true;
    botaoPesquisar.textContent = "Pesquisando...";

    try {

        const parametros = new URLSearchParams({
            q: termo,
            size: "12",
            fields: campos
        });

        // Endpoint de pesquisa
        const resposta = await fetch(
            `${API}/artworks/search?${parametros.toString()}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API.");
        }

        const dados = await resposta.json();

        if (!dados.data || dados.data.length === 0) {

            mostrarMensagem(
                "Nenhuma obra foi encontrada. Tente outra pesquisa.",
                "warning"
            );

            return;
        }

        mensagem.innerHTML = "";
        quantidade.textContent = dados.data.length + " obras encontradas";

        mostrarObras(dados.data);

    } catch (erro) {

        console.error(erro);

        mostrarMensagem(
            "Não foi possível acessar o acervo. Verifique sua conexão e tente novamente.",
            "danger"
        );

    } finally {

        botaoPesquisar.disabled = false;
        botaoPesquisar.textContent = "Pesquisar";

    }

}


// Mostra os cartões das obras
function mostrarObras(obras) {

    listaObras.innerHTML = "";

    obras.forEach(function(obra) {

        const imagem = pegarImagem(obra);

        let imagemHTML = "";

        if (imagem) {

            imagemHTML = `
                <img
                    src="${imagem}"
                    alt="${protegerTexto(obra.title)}"
                    loading="lazy"
                >
            `;

        } else {

            imagemHTML = `
                <div class="sem-imagem">
                    Imagem não disponível
                </div>
            `;

        }

        const cartao = document.createElement("div");

        cartao.className = "col-12 col-sm-6 col-lg-4";

        cartao.innerHTML = `

            <div class="cartao">

                ${imagemHTML}

                <div class="cartao-conteudo">

                    <h4>
                        ${protegerTexto(obra.title || "Obra sem título")}
                    </h4>

                    <p>
                        <strong>Artista:</strong>
                        ${protegerTexto(obra.artist_title || "Não informado")}
                    </p>

                    <p>
                        <strong>Data:</strong>
                        ${protegerTexto(obra.date_display || "Não informada")}
                    </p>

                    <button
                        class="btn btn-detalhes"
                        data-id="${Number(obra.id)}"
                    >
                        Ver mais informações
                    </button>

                </div>

            </div>

        `;

        listaObras.appendChild(cartao);

    });

}


// Busca os detalhes de uma obra
async function buscarDetalhes(id) {

    areaDetalhes.hidden = false;

    conteudoDetalhes.innerHTML = `
        <p>Carregando informações...</p>
    `;

    areaDetalhes.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {

        const parametros = new URLSearchParams({
            fields: campos
        });

        // Endpoint de detalhes
        const resposta = await fetch(
            `${API}/artworks/${encodeURIComponent(id)}?${parametros.toString()}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar os detalhes.");
        }

        const resultado = await resposta.json();

        mostrarDetalhes(resultado.data);

    } catch (erro) {

        console.error(erro);

        conteudoDetalhes.innerHTML = `
            <div class="alert alert-danger">
                Não foi possível carregar as informações desta obra.
            </div>
        `;

    }

}


// Exibe os detalhes na própria página
function mostrarDetalhes(obra) {

    if (!obra) {
        conteudoDetalhes.innerHTML = "Obra não encontrada.";
        return;
    }

    const imagem = pegarImagem(obra);

    let imagemHTML = "";

    if (imagem) {

        imagemHTML = `
            <img
                src="${imagem}"
                class="imagem-detalhe"
                alt="${protegerTexto(obra.title)}"
            >
        `;

    }

    conteudoDetalhes.innerHTML = `

        ${imagemHTML}

        <h4>${protegerTexto(obra.title)}</h4>

        <p>
            <strong>Artista:</strong>
            ${protegerTexto(obra.artist_display || "Não informado")}
        </p>

        <p>
            <strong>Data:</strong>
            ${protegerTexto(obra.date_display || "Não informada")}
        </p>

        <p>
            <strong>Origem:</strong>
            ${protegerTexto(obra.place_of_origin || "Não informada")}
        </p>

        <p>
            <strong>Material:</strong>
            ${protegerTexto(obra.medium_display || "Não informado")}
        </p>

        <p>
            <strong>Dimensões:</strong>
            ${protegerTexto(obra.dimensions || "Não informadas")}
        </p>

        <p>
            <strong>Estilo:</strong>
            ${protegerTexto(obra.style_title || "Não informado")}
        </p>

        <p>
            <strong>Classificação:</strong>
            ${protegerTexto(obra.classification_title || "Não informada")}
        </p>

        <p>
            <strong>Descrição:</strong>
            ${protegerTexto(obra.description || "Descrição não disponível.")}
        </p>

        <p>
            <strong>Crédito:</strong>
            ${protegerTexto(obra.credit_line || "Não informado")}
        </p>

    `;

}


// Impede o recarregamento do formulário
formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    pesquisarObras(campoPesquisa.value.trim());

});


// Botões de detalhes
listaObras.addEventListener("click", function(evento) {

    const botao = evento.target.closest("[data-id]");

    if (!botao) {
        return;
    }

    buscarDetalhes(botao.dataset.id);

});


// Fecha os detalhes
fecharDetalhes.addEventListener("click", function() {

    areaDetalhes.hidden = true;

});


// Pesquisa inicial
pesquisarObras("painting");
