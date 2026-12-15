// PÁGINA: DETALHES E ATENDIMENTO (técnico)
// Mostra o chamado e um formulário para gerenciar o atendimento:
// status, prioridade, técnico responsável, observações técnicas e solução aplicada.
// A solução é obrigatória para concluir o chamado.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { mostrarAlerta, limparAlerta } from '/components/alerta.js';
import { preencherCabecalho, criarCartaoInformacoes, criarCartaoLinhaDoTempo } from '/components/detalhes-chamado.js';
import { buscarChamado, atualizarAtendimento } from '/services/chamados.service.js';
import { listarTecnicos } from '/services/usuarios.service.js';
import { STATUS, PRIORIDADES, preencherSelect } from '/scripts/constantes.js';
import { LIMITES } from '/scripts/validacao.js';

const area = document.getElementById('area-estado');
const id = new URLSearchParams(window.location.search).get('id');
const VOLTAR = { texto: 'Ver todas as demandas', href: '/pages/todas-demandas.html' };
const CAMPOS = ['status', 'prioridade', 'tecnicoId', 'observacoes', 'solucao'];

let chamado = null;
let cartaoTempo = null;
let form = null;
let areaAlerta = null;

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function erroDoCampo(nome, mensagem) {
  document.getElementById(`erro-${nome}`).textContent = mensagem;
  const campo = form.elements[nome];
  if (mensagem) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
}

// Coloca no formulário os valores atuais do chamado.
function preencherFormulario() {
  form.elements.status.value = chamado.status;
  form.elements.prioridade.value = chamado.prioridade;
  form.elements.tecnicoId.value = chamado.tecnico ? String(chamado.tecnico.id) : '';
  form.elements.observacoes.value = chamado.observacoes || '';
  form.elements.solucao.value = chamado.solucao || '';
}

// O HTML abaixo é fixo (não contém dados de usuários), por isso pode usar innerHTML.
function criarCartaoGerenciar(tecnicos) {
  const cartao = criar('section', 'cartao');
  cartao.setAttribute('aria-labelledby', 'titulo-gerenciar');
  cartao.innerHTML = `
    <h2 id="titulo-gerenciar">Gerenciar atendimento</h2>
    <p class="ajuda">Atualize o andamento desta demanda.</p>
    <div id="alerta-atendimento"></div>
    <form id="form-atendimento" novalidate>
      <div class="campos-duplos campos-duplos--status">
        <div class="campo">
          <label for="status">Status</label>
          <select id="status" name="status" aria-describedby="erro-status"></select>
          <p class="campo__erro" id="erro-status"></p>
        </div>
        <div class="campo">
          <label for="prioridade">Prioridade</label>
          <select id="prioridade" name="prioridade" aria-describedby="erro-prioridade"></select>
          <p class="campo__erro" id="erro-prioridade"></p>
        </div>
      </div>
      <div class="campo">
        <label for="tecnicoId">Técnico responsável</label>
        <select id="tecnicoId" name="tecnicoId" aria-describedby="erro-tecnicoId"></select>
        <p class="campo__erro" id="erro-tecnicoId"></p>
      </div>
      <div class="campo">
        <label for="observacoes">Observações técnicas</label>
        <textarea id="observacoes" name="observacoes" rows="4" maxlength="${LIMITES.texto}"
                  aria-describedby="ajuda-observacoes erro-observacoes"></textarea>
        <p class="ajuda" id="ajuda-observacoes">Visíveis apenas para a equipe técnica.</p>
        <p class="campo__erro" id="erro-observacoes"></p>
      </div>
      <div class="campo">
        <label for="solucao">Solução aplicada</label>
        <textarea id="solucao" name="solucao" rows="4" maxlength="${LIMITES.texto}"
                  placeholder="Descreva o diagnóstico, os reparos realizados e os testes de validação."
                  aria-describedby="ajuda-solucao erro-solucao"></textarea>
        <p class="ajuda" id="ajuda-solucao">Obrigatória ao menos para marcar como concluída.</p>
        <p class="campo__erro" id="erro-solucao"></p>
      </div>
      <div class="acoes-formulario">
        <button type="submit" id="botao-salvar" class="botao botao--primario botao--cheio">Salvar atendimento</button>
      </div>
    </form>`;

  form = cartao.querySelector('form');
  areaAlerta = cartao.querySelector('#alerta-atendimento');

  preencherSelect(form.elements.status, STATUS);
  preencherSelect(form.elements.prioridade, PRIORIDADES);
  const selectTecnico = form.elements.tecnicoId;
  const semResponsavel = criar('option', null, 'Não atribuído');
  semResponsavel.value = '';
  selectTecnico.appendChild(semResponsavel);
  tecnicos.forEach((t) => {
    const opcao = criar('option', null, t.nome);
    opcao.value = String(t.id);
    selectTecnico.appendChild(opcao);
  });

  form.addEventListener('submit', salvar);
  return cartao;
}

async function salvar(evento) {
  evento.preventDefault();
  limparAlerta(areaAlerta);
  CAMPOS.forEach((nome) => erroDoCampo(nome, ''));

  const dados = {
    status: form.elements.status.value,
    prioridade: form.elements.prioridade.value,
    tecnicoId: form.elements.tecnicoId.value === '' ? null : Number(form.elements.tecnicoId.value),
    observacoes: form.elements.observacoes.value,
    solucao: form.elements.solucao.value,
  };

  // Regra do protótipo: sem solução registrada, não dá para concluir.
  if (dados.status === 'Concluída' && !dados.solucao.trim()) {
    erroDoCampo('solucao', 'Descreva a solução aplicada para concluir o chamado.');
    form.elements.solucao.focus();
    return;
  }

  const botao = document.getElementById('botao-salvar');
  botao.disabled = true;
  botao.textContent = 'Salvando…';
  try {
    chamado = await atualizarAtendimento(chamado.id, dados);
    preencherFormulario();
    const novoCartao = criarCartaoLinhaDoTempo(chamado.historico, 'Atualizações do atendimento');
    cartaoTempo.replaceWith(novoCartao);
    cartaoTempo = novoCartao;
    mostrarAlerta(areaAlerta, 'sucesso', 'Atendimento salvo. As alterações ficaram registradas no histórico da demanda.').focus();
  } catch (erro) {
    const erros = erro.erros || {};
    CAMPOS.forEach((nome) => { if (erros[nome]) erroDoCampo(nome, erros[nome]); });
    mostrarAlerta(areaAlerta, 'erro', erro.message).focus();
  } finally {
    botao.disabled = false;
    botao.textContent = 'Salvar atendimento';
  }
}

function mostrarTela(tecnicos) {
  preencherCabecalho(chamado);

  const esquerda = criar('div', 'pilha');
  esquerda.appendChild(criarCartaoInformacoes(chamado));
  cartaoTempo = criarCartaoLinhaDoTempo(chamado.historico, 'Atualizações do atendimento');
  esquerda.appendChild(cartaoTempo);

  const grade = criar('div', 'grade-detalhes');
  grade.appendChild(esquerda);
  grade.appendChild(criarCartaoGerenciar(tecnicos));

  area.innerHTML = '';
  area.appendChild(grade);
  preencherFormulario();
}

async function carregar() {
  if (!id) {
    mostrarVazio(area, 'Chamado não encontrado', 'O endereço não indica qual chamado abrir.', VOLTAR);
    return;
  }
  mostrarCarregando(area, 'Carregando chamado…');
  try {
    const [dadosChamado, tecnicos] = await Promise.all([buscarChamado(id), listarTecnicos()]);
    chamado = dadosChamado;
    mostrarTela(tecnicos);
  } catch (erro) {
    if (erro.status === 404 || erro.status === 400) {
      mostrarVazio(area, 'Chamado não encontrado', 'Ele pode não existir ou o servidor pode ter sido reiniciado (os chamados ficam em memória).', VOLTAR);
    } else {
      mostrarErro(area, 'Não foi possível carregar o chamado', erro.message, carregar);
    }
  }
}

function iniciar() {
  renderMenu('todas-demandas');
  carregar();
}

const sessao = exigirLogin(['tecnico']);
if (sessao) iniciar();
