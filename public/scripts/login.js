// PÁGINA: LOGIN
// Valida e-mail e senha, pede o login ao servidor e leva cada perfil à sua primeira tela.

import { lerSessao, paginaInicial } from '/services/sessao.js';
import { entrar } from '/services/auth.service.js';
import { mostrarAlerta, limparAlerta } from '/components/alerta.js';
import { regrasConta } from '/scripts/validacao.js';

const form = document.getElementById('form-login');
const botao = document.getElementById('botao-entrar');
const areaAlerta = document.getElementById('area-alerta');

function mostrarErroDoCampo(nome, mensagem) {
  document.getElementById(`erro-${nome}`).textContent = mensagem;
  const campo = document.getElementById(nome);
  if (mensagem) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
}

async function aoEnviar(evento) {
  evento.preventDefault();
  limparAlerta(areaAlerta);

  const email = form.elements.email.value;
  const senha = form.elements.senha.value;
  const perfil = form.elements.perfil.value;

  // Valida os dois campos e foca o primeiro que estiver com problema.
  const erroEmail = regrasConta.email(email);
  const erroSenha = regrasConta.senhaLogin(senha);
  mostrarErroDoCampo('email', erroEmail);
  mostrarErroDoCampo('senha', erroSenha);
  if (erroEmail || erroSenha) {
    (erroEmail ? form.elements.email : form.elements.senha).focus();
    return;
  }

  botao.disabled = true;
  botao.textContent = 'Entrando…';
  try {
    const usuario = await entrar({ email: email.trim(), senha, perfil });
    window.location.href = paginaInicial(usuario.perfil);
  } catch (erro) {
    const erros = erro.erros || {};
    ['email', 'senha'].forEach((nome) => mostrarErroDoCampo(nome, erros[nome] || ''));
    mostrarAlerta(areaAlerta, 'erro', erro.message).focus();
    botao.disabled = false;
    botao.textContent = 'Entrar na plataforma';
  }
}

function iniciar() {
  if (new URLSearchParams(window.location.search).get('sessao') === 'expirada') {
    mostrarAlerta(areaAlerta, 'erro', 'Sua sessão expirou. Entre novamente.');
  }
  form.addEventListener('submit', aoEnviar);
}

// Quem já está logado vai direto para a sua tela.
const sessao = lerSessao();
if (sessao) window.location.replace(paginaInicial(sessao.usuario.perfil));
else iniciar();
