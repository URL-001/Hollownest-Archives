   Como usar o sistema de login pela DevTool

   - Abra a pagina no navegador e pressione F12.
   - Va na aba "Application" > "Local Storage" > selecione o endereco do site.
   - Apague as chaves "hallownest_contas" e "hallownest_user" caso ja existam.

   - Clique no botao "Login" (o modal #loginModal deve abrir).
   - Clique em enviar sem digitar nada.
   Esperado: #loginFeedback mostra "Preencha usuário/e-mail e senha para continuar."
   Esperado: Nenhuma chave e salva no Local Storage.

   - Digite "Cavaleiro@hallownest.com" em #loginUser e "1234" em #loginPassword.
   - Envie o formulario.
   Esperado: #loginFeedback mostra "Conta criada para Cavaleiro. Bem-vindo ao acervo!"
   Esperado: Apos 900ms, o modal fecha e os campos sao limpos.
   Esperado: O botao muda para " Cavaleiro (Sair)" e perde os atributos data-bs-toggle e data-bs-target.
   Esperado (Local Storage):
       * hallownest_user = "Cavaleiro"
       * hallownest_contas contem a chave "cavaleiro@hallownest.com" (tudo em minusculo).

   - Pressione F5 para recarregar a pagina.
   Esperado: O botao continua exibindo " Cavaleiro (Sair)".

   - Clique no botao " Cavaleiro (Sair)".
   Esperado: O modal nao abre.
   Esperado: A chave "hallownest_user" some do Local Storage.
   Esperado: O botao volta para " Login" com data-bs-toggle="modal" e data-bs-target="#loginModal".

   - Clique em "Login" para abrir o modal novamente.
   - Digite "CAVALEIRO@hallownest.com" (maiusculas) e senha errada "9999".
   Esperado: #loginFeedback mostra "Senha incorreta para esta conta." e o modal continua aberto.
   - Digite a senha correta "1234" e envie.
   Esperado: #loginFeedback mostra "Bem-vindo de volta, Cavaleiro.", entra na conta e fecha o modal.