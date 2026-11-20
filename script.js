document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const loginFeedback = document.getElementById("loginFeedback");
    const loginBtn = document.querySelector(".login-btn");
    const modalElement = document.getElementById("loginModal");

    const STORAGE_CONTAS = "hallownest_contas";
    const STORAGE_USUARIO_ATIVO = "hallownest_user";

    function obterContas() {
        const dados = localStorage.getItem(STORAGE_CONTAS);
        return dados ? JSON.parse(dados) : {};
    }

    function salvarContas(contas) {
        localStorage.setItem(STORAGE_CONTAS, JSON.stringify(contas));
    }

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

    atualizarEstadoBotao();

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

            setTimeout(() => {
                const modalInstance = bootstrap.Modal.getInstance(modalElement);
                if (modalInstance) {
                    modalInstance.hide();
                }
                loginForm.reset();
            }, 900);
        });
    }
});

const tabLinks = document.querySelectorAll(".sub_nav a[data-tab]");
const tabPanels = document.querySelectorAll("[data-tab-panel]");

function ativarAba(nomeAba) {
    tabLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.tab === nomeAba);
    });

    tabPanels.forEach((panel) => {
        panel.classList.toggle("d-none", panel.dataset.tabPanel !== nomeAba);
    });
}

tabLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const aba = link.dataset.tab;
        if (aba) {
            ativarAba(aba);
        }
    });
});

const STORAGE_DISCUSSOES = "hallownest_discussoes";
const STORAGE_USUARIO_ATIVO = "hallownest_user";

const discussionsListEl = document.getElementById("discussionsList");
const newDiscussionForm = document.getElementById("newDiscussionForm");
const discussionAuthNotice = document.getElementById("discussionAuthNotice");
const threadBoxEl = document.getElementById("discussionThreadBox");
const closeThreadBtn = document.getElementById("closeThreadBtn");
const commentForm = document.getElementById("commentForm");
const commentAuthNotice = document.getElementById("commentAuthNotice");

let topicoSelecionadoId = null;

function obterUsuarioLogado() {
    return localStorage.getItem(STORAGE_USUARIO_ATIVO);
}

function atualizarAvisosAuth() {
    const usuario = obterUsuarioLogado();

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

function obterTopicos() {
    const salvo = localStorage.getItem(STORAGE_DISCUSSOES);
    return salvo ? JSON.parse(salvo) : [];
}

function salvarTopicos(topicos) {
    localStorage.setItem(STORAGE_DISCUSSOES, JSON.stringify(topicos));
}

function formatarRespostas(quantidade) {
    return `${quantidade} ${quantidade === 1 ? "resposta" : "respostas"}`;
}

function renderizarTopicos() {
    if (!discussionsListEl) return;
    const topicos = obterTopicos();
    discussionsListEl.innerHTML = "";

    if (topicos.length === 0) {
        discussionsListEl.innerHTML = `<p class="discussion-empty">Nenhuma discussão publicada ainda. Crie o primeiro tópico acima.</p>`;
        return;
    }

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

if (closeThreadBtn && threadBoxEl) {
    closeThreadBtn.addEventListener("click", () => {
        topicoSelecionadoId = null;
        threadBoxEl.classList.add("d-none");
        renderizarTopicos();
    });
}

renderizarTopicos();
atualizarAvisosAuth();

function obterTopicos() {
    const salvo = localStorage.getItem(STORAGE_DISCUSSOES);
    return salvo ? JSON.parse(salvo) : [];
}
