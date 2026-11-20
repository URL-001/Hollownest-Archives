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
