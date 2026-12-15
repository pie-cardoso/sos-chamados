# SOS Chamados (versão 1 — completa: Níveis 1, 2 e 3)

Aplicação Web para registrar, consultar e atender chamados de problemas nos laboratórios,
compartilhada entre dispositivos da mesma rede local.

- Front-end: HTML, CSS e JavaScript (sem frameworks)
- Back-end: Node.js + Express (única dependência)
- Comunicação: HTTP + JSON
- Armazenamento: **em memória** (chamados, usuários e sessões somem ao desligar o servidor)

## Como executar

1. Instale o [Node.js](https://nodejs.org) (versão 18 ou superior).
2. No terminal, dentro da pasta do projeto:

```
npm install
npm start
```

3. O terminal mostrará algo como:

```
SOS Chamados em execução.
  Neste computador:    http://localhost:3000
  Outros dispositivos: http://192.168.0.15:3000
```

## Usuários de demonstração

Todos usam a senha **`sos12345`** (reiniciar o servidor restaura usuários e senhas).

| Perfil | Nome | E-mail |
|---|---|---|
| Funcionário | Mariana Costa | mariana.costa@sos.local |
| Funcionário | João Pereira | joao.pereira@sos.local |
| Técnico | Rafael Almeida | rafael.almeida@sos.local |
| Técnico | Beatriz Santos | beatriz.santos@sos.local |
| Técnico | Carlos Oliveira | carlos.oliveira@sos.local |

Na tela de login escolha o perfil correspondente ("Funcionário" ou "Técnico").

## Acesso por outro dispositivo (RNF03 / RVF01)

1. Conecte o outro dispositivo (celular, notebook) **na mesma rede Wi-Fi/cabo** do servidor.
2. No navegador dele, abra o endereço "Outros dispositivos" mostrado no terminal
   (IP do servidor + porta `3000`).
3. Se não abrir, quase sempre é o **firewall** do computador servidor:
   - Windows: ao iniciar o Node pela primeira vez, clique em **Permitir acesso** (rede privada).
   - Descobrir o IP manualmente: `ipconfig` (Windows) ou `ip addr` / `ifconfig` (Linux/macOS).
4. Para mudar a porta: `PORT=4000 npm start` (Linux/macOS) ou `set PORT=4000 && npm start` (Windows cmd).

Registre no relatório: **IP do servidor**, **porta** e **URL de acesso**.

## Observando a requisição (RVF02)

No navegador: `F12` → aba **Rede (Network)** → registre um chamado → clique na requisição
`chamados`. Anote o **método** (`POST`), o **status** (`201`), o **corpo enviado** (aba Payload/Requisição)
e a **resposta** (aba Response/Resposta). Faça o mesmo com o `GET` ao abrir a lista.

## Telas

**Funcionário**

| Tela | Endereço | O que faz |
|---|---|---|
| Início | `/pages/inicio.html` | Total, em andamento, concluídas e os 5 chamados mais recentes |
| Minhas demandas | `/pages/minhas-demandas.html` | Todos os chamados, busca, filtro de status e "só os meus" |
| Nova demanda | `/pages/nova-demanda.html` | Formulário com validação e anexo de até 5 fotografias |
| Detalhes | `/pages/detalhe-demanda.html?id=1` | Informações, fotos anexadas, status, técnico responsável e linha do tempo |
| Meu perfil | `/pages/perfil.html` | Editar nome/e-mail e alterar a senha |

**Técnico**

| Tela | Endereço | O que faz |
|---|---|---|
| Painel | `/pages/painel.html` | Indicadores, urgências, gráfico por status e demandas recentes |
| Todas as demandas | `/pages/todas-demandas.html` | Busca e filtros por status, prioridade, categoria, local e período |
| Detalhes e atendimento | `/pages/atendimento.html?id=1` | Alterar status, prioridade, responsável, observações e solução |
| Histórico | `/pages/historico.html` | Demandas concluídas com solução, busca, filtro por mês e **exportação para CSV** |
| Relatórios | `/pages/relatorios.html` | Gráficos por mês, categoria e local, e tempo médio de atendimento |
| Meu perfil | `/pages/perfil.html` | Igual ao do funcionário |

## Estrutura

```
server/
  server.js                    liga o servidor (porta, 0.0.0.0, mostra os IPs)
  app.js                       configura o Express (JSON, arquivos estáticos, rotas, erros)
  config/constantes.js         listas válidas de status, prioridades e categorias
  middleware/auth.js           exige login e perfil (token no cabeçalho Authorization)
  routes/                      auth, usuarios e chamados: ligam caminho + método ao controlador
  controllers/                 validam os dados e montam as respostas
  store/                       chamados, usuários e sessões em memória
public/
  pages/                       uma página HTML por tela (login, funcionário e técnico)
  components/                  menu por perfil, alertas, estados, tabelas, selos, detalhes, paginação,
                               galeria de fotos, gráficos (rosca e barras)
  services/                    api.js (único fetch), sessão, autenticação, chamados e usuários
  scripts/                     lógica de cada página, validação, filtros, formatação, constantes,
                               csv.js (exportação) e imagens.js (redução de fotos)
  styles/                      base.css, layout.css, componentes.css, login.css
```

## API

Todas as rotas, exceto o login, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Caminho | Quem | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | todos | `{ email, senha, perfil }` → `{ token, usuario }` |
| POST | `/api/auth/logout` | logado | Encerra a sessão |
| GET | `/api/me` | logado | Dados de quem está logado |
| PATCH | `/api/me` | logado | Altera `{ nome, email }` |
| PUT | `/api/me/senha` | logado | `{ senhaAtual, novaSenha }` |
| GET | `/api/tecnicos` | técnico | Lista de técnicos (para atribuir responsável) |
| GET | `/api/chamados` | logado | Lista, do mais recente ao mais antigo |
| GET | `/api/chamados/:id` | logado | Um chamado (`404` se não existir) |
| POST | `/api/chamados` | logado | `{ titulo, categoria, laboratorio, computador, descricao, fotos? }` (`fotos`: até 5 × `{ nome, dados }`, imagem JPG/PNG em base64) |
| PATCH | `/api/chamados/:id/atendimento` | técnico | `{ status, prioridade, tecnicoId, observacoes, solucao }` |

Fotos: o navegador reduz cada imagem (máx. 1280 px, JPEG) antes de enviar e o servidor confere formato
e tamanho. A lista (`GET /api/chamados`) traz só `totalFotos`; as imagens vêm apenas em `GET /api/chamados/:id`.
O corpo das requisições aceita até 10 MB (acima disso: erro 413).

Regras: para concluir um chamado é obrigatório registrar a solução; as observações técnicas
só são enviadas a técnicos; a solução só é mostrada ao funcionário depois que o chamado é concluído.

## Exportação (Histórico)

O botão **Exportar CSV** gera `historico-atendimentos-AAAA-MM-DD.csv` com **todas** as demandas do filtro atual
(não só a página visível). O arquivo usa `;` como separador e UTF-8 com BOM, então abre direto no Excel em português.
Textos que começam com `=`, `+`, `-` ou `@` recebem um apóstrofo na frente para o Excel não executá-los como fórmula.

## Limitações conhecidas desta versão

- Tudo fica em memória: ao reiniciar o servidor, os chamados somem e todos precisam entrar de novo.
- O login protege as ações pelo servidor, mas é uma implementação didática: não há limite de
  tentativas, expiração automática da sessão nem HTTPS.
- Relatórios e Histórico refletem só o que está na memória do servidor desde que ele foi iniciado.
- As fotos ficam na memória do servidor; o servidor confere o formato, mas não analisa o conteúdo da imagem.
- Duas pessoas editando o mesmo atendimento ao mesmo tempo: vale a última gravação.

## Personalização

- Nomes dos laboratórios: `public/scripts/constantes.js`
- Categorias, status e prioridades: `server/config/constantes.js` **e** `public/scripts/constantes.js` (mantenha iguais)
- Cores: variáveis no início de `public/styles/base.css`
