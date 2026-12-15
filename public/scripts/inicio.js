// PÁGINA: INÍCIO (funcionário)
// Mostra os totais e os chamados mais recentes (a mesma tabela da lista completa).

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarCarregando, mostrarErro, mostrarVazio } from '/components/estados.js';
import { criarTabelaChamados } from '/components/tabela-chamados.js';
import { listarChamados } from '/services/chamados.service.js';
import { primeiroNome } from '/scripts/formatacao.js';

const QUANTIDADE_RECENTES = 5;
const area = document.getElementById('area-estado');
const cartoes = {
  total: document.getElementById('total'),
  andamento: document.getElementById('andamento'),
  concluidas: document.getElementById('concluidas'),
};

async function carregar() {
  Object.values(cartoes).forEach((el) => { el.textContent = '—'; });
  mostrarCarregando(area, 'Carregando chamados…');
  try {
    const chamados = await listarChamados(); // já vem do mais recente para o mais antigo
    cartoes.total.textContent = String(chamados.length);
    cartoes.andamento.textContent = String(chamados.filter((c) => c.status === 'Em andamento').length);
    cartoes.concluidas.textContent = String(chamados.filter((c) => c.status === 'Concluída').length);

    if (chamados.length === 0) {
      mostrarVazio(area, 'Nenhum chamado registrado ainda', 'Quando alguém registrar um problema, ele aparecerá aqui.', {
        texto: 'Registrar o primeiro chamado',
        href: '/pages/nova-demanda.html',
      });
      return;
    }
    area.innerHTML = '';
    area.appendChild(criarTabelaChamados(chamados.slice(0, QUANTIDADE_RECENTES)));
  } catch (erro) {
    mostrarErro(area, 'Não foi possível carregar os chamados', erro.message, carregar);
  }
}

function iniciar(sessao) {
  renderMenu('inicio');
  document.getElementById('saudacao').textContent = `Olá, ${primeiroNome(sessao.usuario.nome)}`;
  carregar();
}

const sessao = exigirLogin(['funcionario']);
if (sessao) iniciar(sessao);
