// Aguarda o carregamento completo do DOM para configurar o sistema de login e contas
document.addEventListener("DOMContentLoaded", () => {
    // Seletores dos elementos do formulário e do modal de login
    const loginForm = document.getElementById("loginForm");
    const loginFeedback = document.getElementById("loginFeedback");
    const loginBtn = document.querySelector(".login-btn");
    const modalElement = document.getElementById("loginModal");

    // Chaves utilizadas no localStorage para contas cadastradas e sessão ativa
    const STORAGE_CONTAS = "hallownest_contas";
    const STORAGE_USUARIO_ATIVO = "hallownest_user";

    // Recupera o objeto de contas armazenadas no navegador
    function obterContas() {
        const dados = localStorage.getItem(STORAGE_CONTAS);
        return dados ? JSON.parse(dados) : {};
    }

    // Salva o objeto atualizado de contas no localStorage
    function salvarContas(contas) {
        localStorage.setItem(STORAGE_CONTAS, JSON.stringify(contas));
    }

    // Atualiza o botão superior entre "Login" (abre modal) e "Usuário (Sair)"
    function atualizarEstadoBotao() {
        const usuarioAtivo = localStorage.getItem(STORAGE_USUARIO_ATIVO);
        if (!loginBtn) return;

        if (usuarioAtivo) {
            loginBtn.innerHTML = `<span>✦</span> ${usuarioAtivo} (Sair)`;
            loginBtn.removeAttribute("data-bs-toggle");
            loginBtn.removeAttribute("data-bs-target");
        } else {
            loginBtn.innerHTML = `<span>✦</span> Login`;
            loginBtn.setAttribute("data-bs-toggle", "modal");
            loginBtn.setAttribute("data-bs-target", "#loginModal");
        }
    }

    // Inicializa o estado visual do botão ao abrir a página
    atualizarEstadoBotao();

    // Se houver um usuário logado, clicar no botão realiza logout
    if (loginBtn) {
        loginBtn.addEventListener("click", (event) => {
            const usuarioAtivo = localStorage.getItem(STORAGE_USUARIO_ATIVO);
            if (usuarioAtivo) {
                event.preventDefault();
                localStorage.removeItem(STORAGE_USUARIO_ATIVO);
                atualizarEstadoBotao();
                if (loginFeedback) {
                    loginFeedback.textContent = "Você saiu da conta.";
                }
            }
        });
    }

    // Valida o envio do formulário de login (entra em conta existente ou cria nova)
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const entradaUsuario = document.getElementById("loginUser").value.trim();
            const senha = document.getElementById("loginPassword").value;

            if (!entradaUsuario || !senha) {
                if (loginFeedback) {
                    loginFeedback.textContent = "Preencha usuário/e-mail e senha para continuar.";
                }
                return;
            }

            // Chave normalizada para verificar duplicidade sem diferenciar maiúsculas/minúsculas
            const identificador = entradaUsuario.toLowerCase();
            // Extrai apenas o nome antes do '@' caso o usuário digite um e-mail
            const nomeExibicao = entradaUsuario.includes("@")
                ? entradaUsuario.split("@")[0]
                : entradaUsuario;

            const contas = obterContas();

            // 1. Verifica se a conta já existe
            if (Object.prototype.hasOwnProperty.call(contas, identificador)) {
                // Conta existe: valida a senha
                if (contas[identificador].senha !== senha) {
                    if (loginFeedback) {
                        loginFeedback.textContent = "Senha incorreta para esta conta.";
                    }
                    return;
                }

                localStorage.setItem(STORAGE_USUARIO_ATIVO, contas[identificador].nomeExibicao);
                atualizarEstadoBotao();

                if (loginFeedback) {
                    loginFeedback.textContent = `Bem-vindo de volta, ${contas[identificador].nomeExibicao}.`;
                }
            } else {
                // 2. Conta não existe: cria uma nova conta e entra nela
                contas[identificador] = {
                    nomeExibicao: nomeExibicao,
                    senha: senha,
                    criadoEm: new Date().toISOString()
                };
                salvarContas(contas);
                localStorage.setItem(STORAGE_USUARIO_ATIVO, nomeExibicao);
                atualizarEstadoBotao();

                if (loginFeedback) {
                    loginFeedback.textContent = `Conta criada para ${nomeExibicao}. Bem-vindo ao acervo!`;
                }
            }

            // Fecha o modal do Bootstrap automaticamente após 900ms
            setTimeout(() => {
                const modalInstance = bootstrap.Modal.getInstance(modalElement);
                if (modalInstance) {
                    modalInstance.hide();
                }
                loginForm.reset();
            }, 900);
        });
    }

    // Mapeia o id de cada botão de categoria ao respectivo arquivo HTML
    const rotasCategorias = {
        cavaleiro: "./categoria/cavaleiro.html",
        historia: "./categoria/historia.html",
        mapa: "./categoria/mapa.html",
        amuletos: "./categoria/amuletos.html",
        bestiario: "./categoria/bestiario.html",
        personagens: "./categoria/personagens.html"
    };
    
    // Adiciona o redirecionamento ao clicar em cada botão da grade de categorias
    Object.entries(rotasCategorias).forEach(([idBotao, destinoHtml]) => {
        const botao = document.getElementById(idBotao);
        if (botao) {
            botao.addEventListener("click", () => {
                window.location.href = destinoHtml;
            });
        }
    });
}); 


// ==================== Navegação entre abas ====================

// Seleciona todos os links de navegação com data-tab e os painéis com data-tab-panel
const tabLinks = document.querySelectorAll(".sub_nav a[data-tab]");
const tabPanels = document.querySelectorAll("[data-tab-panel]");

// Marca a aba clicada como ativa e oculta os demais painéis com d-none
function ativarAba(nomeAba) {
    tabLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.tab === nomeAba);
    });

    tabPanels.forEach((panel) => {
        panel.classList.toggle("d-none", panel.dataset.tabPanel !== nomeAba);
    });
}

// Intercepta os cliques nas abas para alternar o conteúdo sem recarregar a página
tabLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const aba = link.dataset.tab;
        if (aba) {
            ativarAba(aba);
        }
    });
});

// ==================== Sistema de discussões e comentários ====================

// Chaves do localStorage e referências aos elementos da aba discussões
const STORAGE_DISCUSSOES = "hallownest_discussoes";
const STORAGE_USUARIO_ATIVO = "hallownest_user";

const discussionsListEl = document.getElementById("discussionsList");
const newDiscussionForm = document.getElementById("newDiscussionForm");
const discussionAuthNotice = document.getElementById("discussionAuthNotice");
const threadBoxEl = document.getElementById("discussionThreadBox");
const closeThreadBtn = document.getElementById("closeThreadBtn");
const commentForm = document.getElementById("commentForm");
const commentAuthNotice = document.getElementById("commentAuthNotice");

// Armazena o ID do tópico atualmente aberto na caixa de comentários
let topicoSelecionadoId = null;

// Retorna o nome do usuário logado atualmente (ou null se não estiver logado)
function obterUsuarioLogado() {
    return localStorage.getItem(STORAGE_USUARIO_ATIVO);
}

// Habilita ou bloqueia os formulários de postagem e comentário conforme o login
function atualizarAvisosAuth() {
    const usuario = obterUsuarioLogado();

    // Atualiza o formulário de criação de novo post
    if (newDiscussionForm && discussionAuthNotice) {
        const titleInput = document.getElementById("discussionTitle");
        const bodyInput = document.getElementById("discussionBody");
        const btnPublicar = newDiscussionForm.querySelector("button[type='submit']");

        if (usuario) {
            discussionAuthNotice.textContent = `Publicando como ${usuario}.`;
            if (titleInput) titleInput.disabled = false;
            if (bodyInput) bodyInput.disabled = false;
            if (btnPublicar) btnPublicar.disabled = false;
        } else {
            discussionAuthNotice.textContent = "Você precisa estar logado para criar um post.";
            if (titleInput) titleInput.disabled = true;
            if (bodyInput) bodyInput.disabled = true;
            if (btnPublicar) btnPublicar.disabled = true;
        }
    }

    // Atualiza o formulário de envio de comentários
    if (commentForm && commentAuthNotice) {
        const inputTexto = document.getElementById("commentText");
        const btnComentar = commentForm.querySelector("button[type='submit']");

        if (usuario) {
            commentAuthNotice.textContent = `Comentando como ${usuario}.`;
            if (inputTexto) inputTexto.disabled = false;
            if (btnComentar) btnComentar.disabled = false;
        } else {
            commentAuthNotice.textContent = "Você precisa estar logado para comentar.";
            if (inputTexto) inputTexto.disabled = true;
            if (btnComentar) btnComentar.disabled = true;
        }
    }
}

// Retorna o array de posts salvos no localStorage (inicia vazio)
function obterTopicos() {
    const salvo = localStorage.getItem(STORAGE_DISCUSSOES);
    return salvo ? JSON.parse(salvo) : [];
}

// Salva a lista atualizada de posts no localStorage
function salvarTopicos(topicos) {
    localStorage.setItem(STORAGE_DISCUSSOES, JSON.stringify(topicos));
}

// Formata o texto de contagem de respostas no singular ou plural
function formatarRespostas(quantidade) {
    return `${quantidade} ${quantidade === 1 ? "resposta" : "respostas"}`;
}

// Renderiza visualmente todos os posts na lista da aba discussões
function renderizarTopicos() {
    if (!discussionsListEl) return;
    const topicos = obterTopicos();
    discussionsListEl.innerHTML = "";

    // Exibe aviso quando ainda não existe nenhum post publicado
    if (topicos.length === 0) {
        discussionsListEl.innerHTML = `<p class="discussion-empty">Nenhuma discussão publicada ainda. Crie o primeiro tópico acima.</p>`;
        return;
    }

    // Monta cada item da lista com losango, título, autor e contador de respostas
    topicos.forEach((topico) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = `discussion-item${topico.id === topicoSelecionadoId ? " is-selected" : ""}`;
        item.dataset.topicId = topico.id;

        item.innerHTML = `
            <span class="discussion-item__diamond" aria-hidden="true">◇</span>
            <div class="discussion-item__main">
                <h3>${topico.titulo}</h3>
                <p>Iniciado por ${topico.autor}</p>
            </div>
            <span class="discussion-item__replies">${formatarRespostas(topico.comentarios.length)}</span>
        `;

        item.addEventListener("click", () => {
            abrirTopico(topico.id);
        });

        discussionsListEl.appendChild(item);
    });
}

// Abre o post clicado e renderiza sua mensagem inicial e todos os comentários
function abrirTopico(topicId) {
    const topicos = obterTopicos();
    const topico = topicos.find((t) => t.id === topicId);
    if (!topico || !threadBoxEl) return;

    topicoSelecionadoId = topicId;
    renderizarTopicos();

    document.getElementById("threadMeta").textContent = `Iniciado por ${topico.autor}`;
    document.getElementById("threadTitle").textContent = topico.titulo;
    document.getElementById("threadBody").textContent = topico.mensagem;

    const commentsListEl = document.getElementById("threadCommentsList");
    commentsListEl.innerHTML = "";

    if (topico.comentarios.length === 0) {
        commentsListEl.innerHTML = `<p class="discussion-comment__text py-3">Ainda não há comentários neste tópico.</p>`;
    } else {
        topico.comentarios.forEach((comentario) => {
            const div = document.createElement("div");
            div.className = "discussion-comment";
            div.innerHTML = `
                <div class="discussion-comment__author">${comentario.autor}</div>
                <p class="discussion-comment__text">${comentario.texto}</p>
            `;
            commentsListEl.appendChild(div);
        });
    }

    atualizarAvisosAuth();
    threadBoxEl.classList.remove("d-none");
    threadBoxEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Registra o envio de um novo post vinculado à conta logada
if (newDiscussionForm) {
    newDiscussionForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const usuarioLogado = obterUsuarioLogado();
        if (!usuarioLogado) {
            atualizarAvisosAuth();
            return;
        }

        const titleInput = document.getElementById("discussionTitle");
        const bodyInput = document.getElementById("discussionBody");

        const titulo = titleInput.value.trim();
        const mensagem = bodyInput.value.trim();
        if (!titulo || !mensagem) return;

        const novoTopico = {
            id: `topico-${Date.now()}`,
            titulo,
            autor: usuarioLogado,
            mensagem,
            comentarios: []
        };

        const topicos = obterTopicos();
        topicos.unshift(novoTopico);
        salvarTopicos(topicos);

        newDiscussionForm.reset();
        abrirTopico(novoTopico.id);
    });
}

// Registra o envio de um comentário no post aberto vinculado à conta logada
if (commentForm) {
    commentForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!topicoSelecionadoId) return;

        const usuarioLogado = obterUsuarioLogado();
        if (!usuarioLogado) {
            atualizarAvisosAuth();
            return;
        }

        const textInput = document.getElementById("commentText");
        const texto = textInput.value.trim();
        if (!texto) return;

        const topicos = obterTopicos();
        const topico = topicos.find((t) => t.id === topicoSelecionadoId);
        if (!topico) return;

        topico.comentarios.push({
            autor: usuarioLogado,
            texto
        });

        salvarTopicos(topicos);
        textInput.value = "";
        abrirTopico(topico.id);
    });
}

// Fecha a caixa de comentários do post aberto
if (closeThreadBtn && threadBoxEl) {
    closeThreadBtn.addEventListener("click", () => {
        topicoSelecionadoId = null;
        threadBoxEl.classList.add("d-none");
        renderizarTopicos();
    });
}

// Renderiza a lista inicial de posts e verifica o estado de login ao carregar
renderizarTopicos();
atualizarAvisosAuth();

function obterTopicos() {
    const salvo = localStorage.getItem(STORAGE_DISCUSSOES);
    return salvo ? JSON.parse(salvo) : [];
}
