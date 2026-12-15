// PÁGINA: MEU PERFIL (funcionário e técnico)
// Dois formulários independentes: dados pessoais e troca de senha.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarAlerta, limparAlerta } from '/components/alerta.js';
import { atualizarPerfil, trocarSenha } from '/services/usuarios.service.js';
import { regrasConta } from '/scripts/validacao.js';

const NOME_DO_PERFIL = { funcionario: 'Funcionário', tecnico: 'Técnico' };

const formDados = document.getElementById('form-dados');
const formSenha = document.getElementById('form-senha');
const alertaDados = document.getElementById('alerta-dados');
const alertaSenha = document.getElementById('alerta-senha');

// Mostra (ou limpa) o erro de um campo. "campoId" é o id do <input>; "chave" é o sufixo do <p> de erro.
function erroCampo(campoId, chave, mensagem) {
  document.getElementById(`erro-${chave}`).textContent = mensagem;
  const campo = document.getElementById(campoId);
  if (mensagem) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
}

function preencherDados(usuario) {
  document.getElementById('nome').value = usuario.nome;
  document.getElementById('email').value = usuario.email;
  document.getElementById('info-setor').textContent = usuario.setor;
  document.getElementById('info-perfil').textContent = NOME_DO_PERFIL[usuario.perfil] || '';
}

async function salvarDados(evento) {
  evento.preventDefault();
  limparAlerta(alertaDados);
  const nome = document.getElementById('nome').value;
  const email = document.getElementById('email').value;

  const erroNome = regrasConta.nome(nome);
  const erroEmail = regrasConta.email(email);
  erroCampo('nome', 'nome', erroNome);
  erroCampo('email', 'email', erroEmail);
  if (erroNome || erroEmail) {
    document.getElementById(erroNome ? 'nome' : 'email').focus();
    return;
  }

  const botao = document.getElementById('botao-salvar-dados');
  botao.disabled = true;
  try {
    const usuario = await atualizarPerfil({ nome: nome.trim(), email: email.trim() });
    preencherDados(usuario);
    renderMenu('perfil'); // o nome no menu também muda
    mostrarAlerta(alertaDados, 'sucesso', 'Dados atualizados com sucesso.').focus();
  } catch (erro) {
    const erros = erro.erros || {};
    erroCampo('nome', 'nome', erros.nome || '');
    erroCampo('email', 'email', erros.email || '');
    mostrarAlerta(alertaDados, 'erro', erro.message).focus();
  } finally {
    botao.disabled = false;
  }
}

async function salvarSenha(evento) {
  evento.preventDefault();
  limparAlerta(alertaSenha);
  const senhaAtual = document.getElementById('senha-atual').value;
  const novaSenha = document.getElementById('nova-senha').value;
  const confirmar = document.getElementById('confirmar-senha').value;

  const erros = {
    senhaAtual: regrasConta.senhaAtual(senhaAtual),
    novaSenha: regrasConta.novaSenha(novaSenha),
    confirmar: novaSenha !== confirmar ? 'As senhas não coincidem.' : '',
  };
  erroCampo('senha-atual', 'senhaAtual', erros.senhaAtual);
  erroCampo('nova-senha', 'novaSenha', erros.novaSenha);
  erroCampo('confirmar-senha', 'confirmar', erros.confirmar);
  const primeiro = ['senha-atual', 'nova-senha', 'confirmar-senha'].find((_, i) => Object.values(erros)[i]);
  if (primeiro) {
    document.getElementById(primeiro).focus();
    return;
  }

  const botao = document.getElementById('botao-salvar-senha');
  botao.disabled = true;
  try {
    await trocarSenha({ senhaAtual, novaSenha });
    formSenha.reset();
    mostrarAlerta(alertaSenha, 'sucesso', 'Senha atualizada com sucesso.').focus();
  } catch (erro) {
    const doServidor = erro.erros || {};
    erroCampo('senha-atual', 'senhaAtual', doServidor.senhaAtual || '');
    erroCampo('nova-senha', 'novaSenha', doServidor.novaSenha || '');
    mostrarAlerta(alertaSenha, 'erro', erro.message).focus();
  } finally {
    botao.disabled = false;
  }
}

function iniciar(sessao) {
  renderMenu('perfil');
  preencherDados(sessao.usuario);
  formDados.addEventListener('submit', salvarDados);
  formSenha.addEventListener('submit', salvarSenha);
}

const sessao = exigirLogin();
if (sessao) iniciar(sessao);
