// COMPONENTE: MENU LATERAL
// Monta a marca, os links do perfil de quem está logado e o botão "Sair da conta"
// dentro de <aside id="menu-lateral">. Funcionário e técnico veem menus diferentes.

import { lerSessao } from '/services/sessao.js';
import { sair } from '/services/auth.service.js';

const MENUS = {
  funcionario: [
    { id: 'inicio', texto: 'Início', href: '/pages/inicio.html' },
    { id: 'minhas-demandas', texto: 'Minhas demandas', href: '/pages/minhas-demandas.html' },
    { id: 'nova-demanda', texto: 'Nova demanda', href: '/pages/nova-demanda.html' },
    { id: 'perfil', texto: 'Meu perfil', href: '/pages/perfil.html' },
  ],
  tecnico: [
    { id: 'painel', texto: 'Painel', href: '/pages/painel.html' },
    { id: 'todas-demandas', texto: 'Todas as demandas', href: '/pages/todas-demandas.html' },
    { id: 'historico', texto: 'Histórico', href: '/pages/historico.html' },
    { id: 'relatorios', texto: 'Relatórios', href: '/pages/relatorios.html' },
    { id: 'perfil', texto: 'Meu perfil', href: '/pages/perfil.html' },
  ],
};

const NOME_DO_PERFIL = { funcionario: 'Funcionário', tecnico: 'Técnico' };

export function renderMenu(paginaAtiva) {
  const aside = document.getElementById('menu-lateral');
  const sessao = lerSessao();
  if (!aside || !sessao) return;
  const { nome, perfil } = sessao.usuario;

  aside.innerHTML = `
    <div class="marca">
      <svg class="marca__icone" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="4"/>
        <circle cx="16" cy="16" r="4" fill="currentColor"/>
      </svg>
      <span class="marca__nome">SOS Chamados</span>
    </div>
    <nav aria-label="Menu principal">
      <ul class="menu__lista"></ul>
    </nav>
    <div class="menu__rodape">
      <p class="menu__nome"></p>
      <p class="menu__perfil"></p>
      <button type="button" class="menu__sair">Sair da conta</button>
    </div>`;

  const lista = aside.querySelector('.menu__lista');
  (MENUS[perfil] || []).forEach((item) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.texto;
    a.className = 'menu__link';
    if (item.id === paginaAtiva) a.setAttribute('aria-current', 'page');
    li.appendChild(a);
    lista.appendChild(li);
  });

  // textContent: o nome vem do usuário e nunca deve ser interpretado como HTML.
  aside.querySelector('.menu__nome').textContent = nome;
  aside.querySelector('.menu__perfil').textContent = NOME_DO_PERFIL[perfil] || '';
  aside.querySelector('.menu__sair').addEventListener('click', sair);
}
