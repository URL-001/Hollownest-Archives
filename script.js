document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const loginFeedback = document.getElementById("loginFeedback");
    const loginBtn = document.querySelector(".login-btn");
    const modalElement = document.getElementById("loginModal");

    function atualizarEstadoBotao() {
        const usuarioSalvo = localStorage.getItem("hallownest_user");
        if (!loginBtn) return;

        if (usuarioSalvo) {
            loginBtn.innerHTML = `<span>✦</span> ${usuarioSalvo} (Sair)`;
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
            const usuarioSalvo = localStorage.getItem("hallownest_user");
            if (usuarioSalvo) {
                event.preventDefault();
                localStorage.removeItem("hallownest_user");
                atualizarEstadoBotao();
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const usuario = document.getElementById("loginUser").value.trim();
            const senha = document.getElementById("loginPassword").value.trim();

            if (!usuario || !senha) {
                loginFeedback.textContent = "Preencha usuário e senha para continuar.";
                return;
            }

            const nomeExibicao = usuario.includes("@") ? usuario.split("@")[0] : usuario;
            localStorage.setItem("hallownest_user", nomeExibicao);
            atualizarEstadoBotao();

            loginFeedback.textContent = `Bem-vindo de volta, ${nomeExibicao}.`;

            setTimeout(() => {
                const modalInstance = bootstrap.Modal.getInstance(modalElement);
                if (modalInstance) {
                    modalInstance.hide();
                }
                loginForm.reset();
            }, 700);
        });
    }
});
