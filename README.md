# SOS Chamados 

Aplicação para registrar, consultar e atender chamados de problemas nos laboratórios, compartilhada entre dispositivos da mesma rede local.

- Front-end: HTML, CSS e JavaScript 
- Back-end: Node.js + Express 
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

Todos usam a senha **sos12345**.

| Perfil | Nome | E-mail |
|---|---|---|
| Funcionário | Mariana Costa | mariana.costa@sos.local |
| Funcionário | João Pereira | joao.pereira@sos.local |
| Técnico | Rafael Almeida | rafael.almeida@sos.local |
| Técnico | Beatriz Santos | beatriz.santos@sos.local |
| Técnico | Carlos Oliveira | carlos.oliveira@sos.local |

Na tela de login escolha o perfil correspondente ("Funcionário" ou "Técnico").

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

Regras: para concluir um chamado é obrigatório registrar a solução; as observações técnicas
só são enviadas a técnicos; a solução só é mostrada ao funcionário depois que o chamado é concluído.

## Limitações conhecidas 

- Tudo fica em memória: ao reiniciar o servidor, os chamados somem e todos precisam entrar de novo.
- Relatórios e Histórico refletem só o que está na memória do servidor desde que ele foi iniciado.
- Duas pessoas editando o mesmo atendimento ao mesmo tempo: vale a última gravação.

## Personalização

- Nomes dos laboratórios: `public/scripts/constantes.js`
- Categorias, status e prioridades: `server/config/constantes.js` **e** `public/scripts/constantes.js` (mantenha iguais)
- Cores: variáveis no início de `public/styles/base.css`
