
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORTA = 3000;
const API = "https://api.artic.edu/api/v1";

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


// Envia respostas em JSON
function responderJSON(res, status, dados) {

    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8"
    });

    res.end(JSON.stringify(dados));

}


// Consulta a API oficial
async function consultarAPI(url, res) {

    try {

        const resposta = await fetch(url, {
            headers: {
                "Accept": "application/json",
                "AIC-User-Agent": "Reliquias-do-Tempo"
            }
        });

        const texto = await resposta.text();

        if (!resposta.ok) {

            console.log("Erro da API:", resposta.status, texto);

            responderJSON(res, resposta.status, {
                erro: "A API recusou a requisição.",
                status: resposta.status
            });

            return;
        }

        res.writeHead(200, {
            "Content-Type": "application/json; charset=utf-8"
        });

        res.end(texto);

    } catch (erro) {

        console.log("Erro ao acessar a API:", erro.message);

        responderJSON(res, 502, {
            erro: "Não foi possível conectar ao Art Institute of Chicago."
        });

    }

}


// Servidor
const servidor = http.createServer(async function(req, res) {

    const endereco = new URL(req.url, `http://localhost:${PORTA}`);

    // Pesquisa de obras
    if (endereco.pathname === "/api/search") {

        const termo = endereco.searchParams.get("q");

        if (!termo || !termo.trim()) {

            responderJSON(res, 400, {
                erro: "Digite um termo para pesquisar."
            });

            return;
        }

        const parametros = new URLSearchParams();

        parametros.set("q", termo.trim());
        parametros.set("size", "12");
        parametros.set("fields", campos);

        const url = `${API}/artworks/search?${parametros.toString()}`;

        await consultarAPI(url, res);

        return;
    }


    // Detalhes de uma obra
    if (endereco.pathname.startsWith("/api/artworks/")) {

        const id = endereco.pathname.split("/").pop();

        if (!/^\d+$/.test(id)) {

            responderJSON(res, 400, {
                erro: "Identificador inválido."
            });

            return;
        }

        const parametros = new URLSearchParams();

        parametros.set("fields", campos);

        const url = `${API}/artworks/${id}?${parametros.toString()}`;

        await consultarAPI(url, res);

        return;
    }


    // Abre os arquivos do projeto
    let arquivo = endereco.pathname === "/"
        ? "index.html"
        : endereco.pathname.substring(1);

    const caminho = path.resolve(__dirname, arquivo);

    if (!caminho.startsWith(__dirname + path.sep)) {

        responderJSON(res, 403, {
            erro: "Acesso não permitido."
        });

        return;
    }

    const tipos = {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp"
    };

    fs.readFile(caminho, function(erro, conteudo) {

        if (erro) {

            res.writeHead(404);
            res.end("Arquivo não encontrado.");

            return;
        }

        const extensao = path.extname(caminho);

        res.writeHead(200, {
            "Content-Type": tipos[extensao] || "application/octet-stream"
        });

        res.end(conteudo);

    });

});

servidor.listen(PORTA, function() {

    console.log("--------------------------------");
    console.log("Relíquias do Tempo está online!");
    console.log(`Acesse: http://localhost:${PORTA}`);
    console.log("--------------------------------");

});

