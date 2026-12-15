// COMPONENTE: MENSAGEM DE SUCESSO OU ERRO
// Mostra uma mensagem dentro de um elemento da página.
//   - erro:    role="alert"  (leitores de tela leem na hora)
//   - sucesso: role="status" (leitores de tela leem com educação)

export function mostrarAlerta(container, tipo, texto) {
  container.innerHTML = '';
  const div = document.createElement('div');
  div.className = `alerta alerta--${tipo}`;
  div.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
  div.tabIndex = -1; // permite receber foco por código
  div.textContent = texto;
  container.appendChild(div);
  return div;
}

export function limparAlerta(container) {
  container.innerHTML = '';
}
