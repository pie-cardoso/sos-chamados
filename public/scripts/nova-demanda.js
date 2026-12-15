// PÁGINA: NOVA DEMANDA
// Responsabilidades: montar as opções dos selects, validar os campos,
// liberar/bloquear o botão, enviar o chamado ao servidor e mostrar o resultado.

import { exigirLogin } from '/services/sessao.js';
import { renderMenu } from '/components/menu.js';
import { mostrarAlerta, limparAlerta } from '/components/alerta.js';
import { criarChamado } from '/services/chamados.service.js';
import { regras } from '/scripts/validacao.js';
import { LABORATORIOS, CATEGORIAS, preencherSelect } from '/scripts/constantes.js';
import { MAX_FOTOS, MAX_BYTES, reduzirImagem } from '/scripts/imagens.js';

const form = document.getElementById('form-chamado');
const botao = document.getElementById('botao-enviar');
const areaAlerta = document.getElementById('area-alerta');
const CAMPOS = ['titulo', 'categoria', 'descricao', 'laboratorio', 'computador'];

// Fotografias (opcionais): ficam em memória, já reduzidas, até o envio.
const inputFotos = document.getElementById('fotos');
const listaFotos = document.getElementById('lista-fotos');
const erroFotos = document.getElementById('erro-fotos');
const estadoFotos = document.getElementById('estado-fotos');
const zonaAnexo = document.getElementById('zona-anexo');
let fotos = []; // [{ nome, dados }]
let processando = false;

// Campos que o usuário já visitou: só mostramos erro neles (evita "gritar" antes da hora).
const visitados = new Set();
let enviando = false;

function valorDe(nome) {
  return form.elements[nome].value;
}

function mostrarErroDoCampo(nome, mensagem) {
  const campo = form.elements[nome];
  document.getElementById(`erro-${nome}`).textContent = mensagem;
  if (mensagem) campo.setAttribute('aria-invalid', 'true');
  else campo.removeAttribute('aria-invalid');
}

// Valida um campo; mostra o erro só se ele já foi visitado.
function validarCampo(nome) {
  const mensagem = regras[nome](valorDe(nome));
  mostrarErroDoCampo(nome, visitados.has(nome) ? mensagem : '');
}

function formularioValido() {
  return CAMPOS.every((nome) => regras[nome](valorDe(nome)) === '');
}

// Botão só fica ativo com formulário válido e sem envio em andamento (CS02).
function atualizarBotao() {
  botao.disabled = enviando || processando || !formularioValido();
}

function mostrarErroDeFotos(mensagem) {
  erroFotos.textContent = mensagem;
  if (mensagem) inputFotos.setAttribute('aria-invalid', 'true');
  else inputFotos.removeAttribute('aria-invalid');
}

// Desenha a lista de fotos escolhidas, cada uma com um botão "Remover".
function desenharFotos() {
  listaFotos.innerHTML = '';
  fotos.forEach((foto, i) => {
    const item = document.createElement('li');
    item.className = 'lista-fotos__item';

    const miniatura = document.createElement('img');
    miniatura.src = foto.dados;
    miniatura.alt = ''; // decorativa: o nome do arquivo aparece ao lado
    item.appendChild(miniatura);

    const nome = document.createElement('span');
    nome.className = 'lista-fotos__nome';
    nome.textContent = foto.nome;
    item.appendChild(nome);

    const remover = document.createElement('button');
    remover.type = 'button';
    remover.className = 'botao botao--secundario botao--pequeno';
    remover.textContent = 'Remover';
    remover.setAttribute('aria-label', `Remover ${foto.nome}`);
    remover.addEventListener('click', () => {
      fotos.splice(i, 1);
      desenharFotos();
      mostrarErroDeFotos('');
      inputFotos.focus(); // o foco não se perde com o botão que sumiu
    });
    item.appendChild(remover);
    listaFotos.appendChild(item);
  });
}

// Valida cada arquivo, reduz a imagem e acrescenta à lista. Problemas viram mensagens.
async function adicionarArquivos(arquivos) {
  const mensagens = [];
  processando = true;
  atualizarBotao();
  estadoFotos.textContent = 'Processando imagens…';

  for (const arquivo of arquivos) {
    if (fotos.length >= MAX_FOTOS) {
      mensagens.push(`Você pode anexar no máximo ${MAX_FOTOS} fotografias.`);
      break;
    }
    if (!['image/jpeg', 'image/png'].includes(arquivo.type)) {
      mensagens.push(`"${arquivo.name}" não é uma imagem JPG ou PNG.`);
      continue;
    }
    if (arquivo.size > MAX_BYTES) {
      mensagens.push(`"${arquivo.name}" tem mais de 10 MB.`);
      continue;
    }
    try {
      fotos.push(await reduzirImagem(arquivo));
    } catch (e) {
      mensagens.push(`Não foi possível ler "${arquivo.name}".`);
    }
  }

  processando = false;
  estadoFotos.textContent = '';
  inputFotos.value = ''; // permite escolher o mesmo arquivo de novo
  desenharFotos();
  mostrarErroDeFotos(mensagens.join(' '));
  atualizarBotao();
}

async function aoEnviar(evento) {
  evento.preventDefault(); // não recarrega a página
  if (enviando || !formularioValido()) return;

  limparAlerta(areaAlerta);
  enviando = true;
  botao.textContent = 'Enviando…';
  atualizarBotao();

  try {
    const dados = {};
    CAMPOS.forEach((nome) => { dados[nome] = valorDe(nome); });
    dados.fotos = fotos;
    await criarChamado(dados);

    form.reset();
    fotos = [];
    desenharFotos();
    mostrarErroDeFotos('');
    visitados.clear();
    CAMPOS.forEach((nome) => mostrarErroDoCampo(nome, ''));
    mostrarAlerta(areaAlerta, 'sucesso', 'Chamado registrado com sucesso. Ele já aparece na lista de demandas.').focus();
  } catch (erro) {
    // Se o servidor apontou campos com problema, mostra cada mensagem no campo certo.
    const erros = erro.erros || {};
    CAMPOS.forEach((nome) => {
      if (erros[nome]) {
        visitados.add(nome);
        mostrarErroDoCampo(nome, erros[nome]);
      }
    });
    if (erros.fotos) mostrarErroDeFotos(erros.fotos);
    mostrarAlerta(areaAlerta, 'erro', erro.message).focus();
  } finally {
    enviando = false;
    botao.textContent = 'Enviar chamado';
    atualizarBotao();
  }
}

function iniciar() {
  renderMenu('nova-demanda');
  preencherSelect(form.elements.categoria, CATEGORIAS);
  preencherSelect(form.elements.laboratorio, LABORATORIOS);

  CAMPOS.forEach((nome) => {
    const campo = form.elements[nome];
    const aoMudar = () => {
      validarCampo(nome);
      atualizarBotao();
    };
    campo.addEventListener('input', aoMudar);
    campo.addEventListener('change', aoMudar);
    campo.addEventListener('blur', () => {
      visitados.add(nome);
      aoMudar();
    });
  });
  form.addEventListener('submit', aoEnviar);

  inputFotos.addEventListener('change', () => adicionarArquivos([...inputFotos.files]));
  // Arrastar e soltar (conveniência para quem usa mouse; o botão acima funciona por teclado).
  ['dragenter', 'dragover'].forEach((tipo) =>
    zonaAnexo.addEventListener(tipo, (e) => { e.preventDefault(); zonaAnexo.classList.add('zona-anexo--ativa'); })
  );
  ['dragleave', 'drop'].forEach((tipo) =>
    zonaAnexo.addEventListener(tipo, () => zonaAnexo.classList.remove('zona-anexo--ativa'))
  );
  zonaAnexo.addEventListener('drop', (e) => {
    e.preventDefault();
    adicionarArquivos([...e.dataTransfer.files]);
  });

  atualizarBotao();
}

const sessao = exigirLogin(['funcionario', 'tecnico']);
if (sessao) iniciar();
