// Aguarda o carregamento completo do DOM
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

            const identificador = entradaUsuario.toLowerCase();
            const nomeExibicao = entradaUsuario.includes("@")
                ? entradaUsuario.split("@")[0]
                : entradaUsuario;

            const contas = obterContas();

            if (Object.prototype.hasOwnProperty.call(contas, identificador)) {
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

    // Rotas das páginas de categoria na pasta /categoria/
    const rotasCategorias = {
        cavaleiro: "./categoria/cavaleiro.html",
        historia: "./categoria/historia.html",
        mapa: "./categoria/mapa.html",
        amuletos: "./categoria/amuletos.html",
        bestiario: "./categoria/bestiario.html",
        personagens: "./categoria/personagens.html"
    };

    Object.entries(rotasCategorias).forEach(([idBotao, destinoHtml]) => {
        const botao = document.getElementById(idBotao);
        if (botao) {
            botao.addEventListener("click", () => {
                window.location.href = destinoHtml;
            });
        }
    });

    // ==================== Sistema de favoritos (multi-página) ====================
    const STORAGE_FAVORITOS = "hallownest_favoritos";
    const STORAGE_DESTINO_PENDENTE = "hallownest_destino_pendente";

    const favoritesGridEl = document.getElementById("favoritesGrid");
    const favoritesCountEl = document.getElementById("favoritesCount");
    const favToggleButtons = document.querySelectorAll(".fav-toggle-btn");

    function obterFavoritos() {
        const salvo = localStorage.getItem(STORAGE_FAVORITOS);
        return salvo ? JSON.parse(salvo) : [];
    }

    function salvarFavoritos(lista) {
        localStorage.setItem(STORAGE_FAVORITOS, JSON.stringify(lista));
    }

    function formatarContadorDoisDigitos(total) {
        return String(total).padStart(2, "0");
    }

    function estaEmSubpastaCategoria() {
        return window.location.pathname.includes("/categoria/");
    }

    function obterPaginaAtualRelativa() {
        const caminho = window.location.pathname;
        if (caminho.includes("/categoria/")) {
            const arquivo = caminho.split("/categoria/").pop();
            return `categoria/${arquivo}`;
        }
        return "index.html";
    }

    function resolverCaminhoParaContextoAtual(caminhoRaiz) {
        if (!caminhoRaiz || caminhoRaiz.startsWith("#") || caminhoRaiz.startsWith("http")) {
            return caminhoRaiz;
        }
        const limpo = caminhoRaiz.replace(/^\.\//, "");
        return estaEmSubpastaCategoria() ? `../${limpo}` : `./${limpo}`;
    }

    function atualizarBotoesFavorito() {
        const favoritos = obterFavoritos();
        const idsSalvos = new Set(favoritos.map((item) => item.id));

        favToggleButtons.forEach((btn) => {
            const estaSalvo = idsSalvos.has(btn.dataset.favId);
            btn.classList.toggle("is-favorited", estaSalvo);
            btn.innerHTML = estaSalvo
                ? `<span>♥</span> Favoritado`
                : `<span>♡</span> Favoritar`;
        });
    }

    function focalizarElementoAlvo(seletor, aba) {
        if (aba && typeof ativarAba === "function" && document.querySelector(`[data-tab-panel="${aba}"]`)) {
            ativarAba(aba);
        }

        if (!seletor) return;

        requestAnimationFrame(() => {
            const elemento = document.querySelector(seletor);
            if (elemento) {
                elemento.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        });
    }

    function verificarNavegacaoPendente() {
        const bruto = localStorage.getItem(STORAGE_DESTINO_PENDENTE);
        if (!bruto) return;

        localStorage.removeItem(STORAGE_DESTINO_PENDENTE);

        try {
            const destino = JSON.parse(bruto);
            setTimeout(() => {
                focalizarElementoAlvo(destino.alvo, destino.aba);
            }, 120);
        } catch {
            // Ignora caso o registro esteja inválido
        }
    }

    function navegarParaItemFavoritado(item) {
        const paginaAtual = obterPaginaAtualRelativa();
        const paginaDestino = (item.pagina || "index.html").replace(/^\.\//, "");
        const alvoSeletor = item.alvo || (item.url && item.url.startsWith("#") ? item.url : "");

        if (paginaAtual === paginaDestino) {
            focalizarElementoAlvo(alvoSeletor, item.aba || "principal");
            return;
        }

        localStorage.setItem(
            STORAGE_DESTINO_PENDENTE,
            JSON.stringify({
                alvo: alvoSeletor,
                aba: item.aba || "principal"
            })
        );

        const urlFinal = resolverCaminhoParaContextoAtual(paginaDestino);
        window.location.href = alvoSeletor ? `${urlFinal}${alvoSeletor}` : urlFinal;
    }

    function renderizarFavoritos() {
        const favoritos = obterFavoritos();

        if (favoritesCountEl) {
            favoritesCountEl.textContent = formatarContadorDoisDigitos(favoritos.length);
        }

        if (!favoritesGridEl) return;
        favoritesGridEl.innerHTML = "";

        if (favoritos.length === 0) {
            favoritesGridEl.innerHTML = `
                <div class="col-12">
                    <p class="favorites-empty">Nenhum registro favoritado no momento. Use o botão "Favoritar" nos artigos, categorias ou criaturas.</p>
                </div>
            `;
            return;
        }

        favoritos.forEach((item) => {
            const col = document.createElement("div");
            col.className = "col-12 col-md-6 col-lg-4";

            const hrefVisual = resolverCaminhoParaContextoAtual(item.pagina || "index.html") + (item.alvo || "");

            col.innerHTML = `
                <article class="favorite-card h-100">
                    <div>
                        <div class="favorite-card__top">
                            <span class="favorite-card__category">${item.categoria}</span>
                            <button type="button" class="fav-toggle-btn is-favorited" data-remove-fav-id="${item.id}" title="Remover dos favoritos">
                                <span>♥</span> Salvo
                            </button>
                        </div>
                        <h3 class="favorite-card__title">${item.titulo}</h3>
                        <p class="favorite-card__summary">${item.resumo}</p>
                    </div>
                    <div class="favorite-card__footer">
                        <a href="${hrefVisual}" class="favorite-card__open">Abrir Arquivo <span>→</span></a>
                        <span class="favorite-card__diamond" aria-hidden="true">◇</span>
                    </div>
                </article>
            `;

            const linkAbrir = col.querySelector(".favorite-card__open");
            if (linkAbrir) {
                linkAbrir.addEventListener("click", (event) => {
                    event.preventDefault();
                    navegarParaItemFavoritado(item);
                });
            }

            const btnRemover = col.querySelector("[data-remove-fav-id]");
            if (btnRemover) {
                btnRemover.addEventListener("click", () => {
                    alternarFavorito({ id: item.id });
                });
            }

            favoritesGridEl.appendChild(col);
        });
    }

    function alternarFavorito(dadosItem) {
        const favoritos = obterFavoritos();
        const indiceExistente = favoritos.findIndex((item) => item.id === dadosItem.id);

        if (indiceExistente >= 0) {
            favoritos.splice(indiceExistente, 1);
        } else {
            const paginaDetectada = dadosItem.pagina
                ? dadosItem.pagina.replace(/^\.\//, "")
                : obterPaginaAtualRelativa();

            favoritos.push({
                id: dadosItem.id,
                titulo: dadosItem.titulo || "Artigo sem título",
                categoria: dadosItem.categoria || "Arquivo",
                resumo: dadosItem.resumo || "Registro preservado do acervo de Hallownest.",
                pagina: paginaDetectada,
                aba: dadosItem.aba || "principal",
                alvo: dadosItem.alvo || "",
                url: dadosItem.url || ""
            });
        }

        salvarFavoritos(favoritos);
        atualizarBotoesFavorito();
        renderizarFavoritos();
    }

    favToggleButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            alternarFavorito({
                id: btn.dataset.favId,
                titulo: btn.dataset.favTitle,
                categoria: btn.dataset.favCategory,
                resumo: btn.dataset.favSummary,
                pagina: btn.dataset.favPage,
                aba: btn.dataset.favTab,
                alvo: btn.dataset.favTarget,
                url: btn.dataset.favUrl
            });
        });
    });

    atualizarBotoesFavorito();
    renderizarFavoritos();
    verificarNavegacaoPendente();

    // ==================== Sistema de Feedback ====================
    const STORAGE_FEEDBACKS = "hallownest_feedbacks";

    const feedbackForm = document.getElementById("feedbackForm");
    const ratingButtons = document.querySelectorAll(".feedback-rating__btn");
    const ratingInput = document.getElementById("feedbackRating");
    const feedbackStatusEl = document.getElementById("feedbackStatus");
    const feedbackHistoryWrapper = document.getElementById("feedbackHistoryWrapper");
    const feedbackHistoryList = document.getElementById("feedbackHistoryList");
    const clearFeedbackHistoryBtn = document.getElementById("clearFeedbackHistoryBtn");

    function obterFeedbacks() {
        const salvo = localStorage.getItem(STORAGE_FEEDBACKS);
        return salvo ? JSON.parse(salvo) : [];
    }

    function salvarFeedbacks(lista) {
        localStorage.setItem(STORAGE_FEEDBACKS, JSON.stringify(lista));
    }

    function selecionarNota(nota) {
        if (ratingInput) {
            ratingInput.value = nota;
        }
        ratingButtons.forEach((btn) => {
            btn.classList.toggle("is-selected", btn.dataset.rating === String(nota));
        });
    }

    ratingButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            selecionarNota(btn.dataset.rating);
            if (feedbackStatusEl && feedbackStatusEl.classList.contains("is-error")) {
                feedbackStatusEl.textContent = "";
                feedbackStatusEl.classList.remove("is-error");
            }
        });
    });

    function renderizarHistoricoFeedback() {
        if (!feedbackHistoryWrapper || !feedbackHistoryList) return;
        const lista = obterFeedbacks();

        if (lista.length === 0) {
            feedbackHistoryWrapper.classList.add("d-none");
            feedbackHistoryList.innerHTML = "";
            return;
        }

        feedbackHistoryWrapper.classList.remove("d-none");
        feedbackHistoryList.innerHTML = "";

        lista.forEach((item) => {
            const div = document.createElement("div");
            div.className = "feedback-history__item";
            div.innerHTML = `
                <div class="feedback-history__meta">
                    <span>${item.assunto} • Nota ${item.nota}/5</span>
                    <span>${item.autor} • ${item.data}</span>
                </div>
                <p class="feedback-history__text">${item.mensagem}</p>
            `;
            feedbackHistoryList.appendChild(div);
        });
    }

    if (feedbackForm) {
        feedbackForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const nota = ratingInput ? ratingInput.value : "";
            const assunto = document.getElementById("feedbackSubject").value;
            const mensagem = document.getElementById("feedbackMessage").value.trim();
            const email = document.getElementById("feedbackEmail").value.trim();

            if (!nota) {
                if (feedbackStatusEl) {
                    feedbackStatusEl.textContent = "Selecione uma nota de 1 a 5 antes de enviar.";
                    feedbackStatusEl.classList.add("is-error");
                }
                return;
            }

            if (!assunto || !mensagem || !email) {
                if (feedbackStatusEl) {
                    feedbackStatusEl.textContent = "Preencha o assunto, a mensagem e o seu e-mail.";
                    feedbackStatusEl.classList.add("is-error");
                }
                return;
            }

            const usuarioLogado = localStorage.getItem(STORAGE_USUARIO_ATIVO);
            const autor = usuarioLogado || email;

            const novoRegistro = {
                id: `fb-${Date.now()}`,
                nota,
                assunto,
                mensagem,
                email,
                autor,
                data: new Date().toLocaleDateString("pt-BR")
            };

            const lista = obterFeedbacks();
            lista.unshift(novoRegistro);
            salvarFeedbacks(lista);

            feedbackForm.reset();
            selecionarNota("");

            if (feedbackStatusEl) {
                feedbackStatusEl.classList.remove("is-error");
                feedbackStatusEl.textContent = "Relato enviado aos arquivos com sucesso. Obrigado pela contribuição!";
            }

            renderizarHistoricoFeedback();
        });
    }

    if (clearFeedbackHistoryBtn) {
        clearFeedbackHistoryBtn.addEventListener("click", () => {
            localStorage.removeItem(STORAGE_FEEDBACKS);
            renderizarHistoricoFeedback();
            if (feedbackStatusEl) {
                feedbackStatusEl.textContent = "";
            }
        });
    }

    renderizarHistoricoFeedback();
});

// ==================== Navegação entre abas ====================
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

// ==================== Sistema de discussões e comentários ====================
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
