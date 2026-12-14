// SCRIPT ESCRITO POR VICTOR GABRIEL

const API = "https://openaccess-api.clevelandart.org/api";

const formulario = document.getElementById("formPesquisa");
const campoPesquisa = document.getElementById("campoPesquisa");
const listaObras = document.getElementById("listaObras");
const mensagem = document.getElementById("mensagem");
const quantidade = document.getElementById("quantidade");
const areaDetalhes = document.getElementById("areaDetalhes");
const conteudoDetalhes = document.getElementById("conteudoDetalhes");
const fecharDetalhes = document.getElementById("fecharDetalhes");
const botaoPesquisar = document.getElementById("botaoPesquisar");


// essa função pesquisa as obras no museu
async function pesquisarObras(termo) {

    listaObras.innerHTML = "";
    quantidade.textContent = "";
    mensagem.textContent = "Carregando obras...";
    areaDetalhes.hidden = true;
    botaoPesquisar.disabled = true;

    try {
        const url = `${API}/artworks/?q=${encodeURIComponent(termo)}&has_image=1&cc0=1&limit=12`;
        const resposta = await fetch(url);

        if (!resposta.ok) throw new Error("Erro ao consultar o museu.");

        const dados = await resposta.json();

        listaObras.innerHTML = "";

        if (!dados.data || dados.data.length === 0) {
            mensagem.textContent = "Nenhuma obra encontrada. Tente outra pesquisa.";
            return;
        }

        mensagem.textContent = "";
        quantidade.textContent = `${dados.data.length} obras encontradas`;

        dados.data.forEach(function(obra) {

            const imagem = obra.images?.web?.url;
            const artista = obra.creators?.map(c => c.description).join(", ") || "Artista não informado";
            const titulo = obra.title || "Obra sem título";
            const data = obra.creation_date || "Data não informada";

            const card = document.createElement("div");
            card.className = "col-md-4";

            card.innerHTML = `
                <div class="card h-100">
                    <img src="${imagem}" class="card-img-top" alt="${titulo}">
                    <div class="card-body">
                        <h5 class="card-title">${titulo}</h5>
                        <p class="card-text">${artista}</p>
                        <p class="card-text">${data}</p>
                        <button class="btn btn-pesquisar" data-id="${obra.id}">
                            Ver mais
                        </button>
                    </div>
                </div>
            `;

            listaObras.appendChild(card);
        });

    } catch (erro) {
        console.log(erro);
        mensagem.textContent = "Não foi possível carregar as obras. Tente novamente.";
    }
    finally {
        botaoPesquisar.disabled = false;
    }
}


// essa função busca os detalhes de uma obra
async function buscarDetalhes(id) {

    conteudoDetalhes.innerHTML = "<p>Carregando informações...</p>";
    areaDetalhes.hidden = false;

    try {
        const resposta = await fetch(`${API}/artworks/${encodeURIComponent(id)}`);

        if (!resposta.ok) {
            throw new Error("Erro ao buscar detalhes.");
        }

        const resultado = await resposta.json();
        const obra = resultado.data;

        const imagem = obra.images?.web?.url;
        const artista = obra.creators?.map(c => c.description).join(", ") || "Não informado";

        const descricao = obra.wall_description ||
                          obra.did_you_know ||
                          obra.tombstone ||
                          "Não há uma descrição disponível para esta obra.";

        conteudoDetalhes.innerHTML = `
        <div class="row g-4">
            <div class="col-md-5">
                <img src="${imagem}" class="img-fluid rounded" alt="${obra.title}">
            </div>

            <div class="col-md-7">
                <h2>${obra.title || "Obra sem título"}</h2>
                <p><strong>Artista:</strong> ${artista}</p>
                <p><strong>Data:</strong> ${obra.creation_date || "Não informada"}</p>
                <p><strong>Técnica:</strong> ${obra.technique || "Não informada"}</p>
                <p><strong>Cultura:</strong> ${obra.culture || "Não informada"}</p>
                <p><strong>Departamento:</strong> ${obra.department || "Não informado"}</p>

                <hr>
                <h5>Sobre a obra</h5>
                <p>${descricao}</p>

                <a href="${obra.url}" target="_blank" rel="noopener noreferrer">
                    Ver no site do museu
                </a>
            </div>
        </div>
        `;

        areaDetalhes.scrollIntoView({ behavior: "smooth" });

    } catch (erro) {
        console.log(erro);
        conteudoDetalhes.innerHTML = "<p>Não foi possível carregar os detalhes desta obra.</p>";
    }
}


// Quando clicar em pesquisar
formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();
    const termo = campoPesquisa.value.trim();

    if (termo !== "") {
        pesquisarObras(termo);
    }
});


// Botões de ver mais
listaObras.addEventListener("click", function(evento) {

    const botao = evento.target.closest("button[data-id]");
    if (botao) {
        buscarDetalhes(botao.dataset.id);
    }
});

// Fechar detalhes
fecharDetalhes.addEventListener("click", function() {
    areaDetalhes.hidden = true;
});
