// INICIALIZAÇÃO DO SERVIDOR
// Escuta em 0.0.0.0 para aceitar conexões de outros dispositivos da rede local
// e mostra no terminal os endereços que podem ser usados.

const os = require('os');
const app = require('./app');

const PORT = process.env.PORT || 3000;

function enderecosDaRede() {
  const lista = [];
  for (const interfaces of Object.values(os.networkInterfaces())) {
    for (const iface of interfaces || []) {
      if (iface.family === 'IPv4' && !iface.internal) lista.push(iface.address);
    }
  }
  return lista;
}

app.listen(PORT, '0.0.0.0', () => {
  console.log('SOS Chamados em execução.');
  console.log(`  Neste computador:    http://localhost:${PORT}`);
  const ips = enderecosDaRede();
  if (ips.length === 0) {
    console.log('  Rede local: nenhum IP encontrado (verifique a conexão).');
  }
  ips.forEach((ip) => console.log(`  Outros dispositivos: http://${ip}:${PORT}`));
  console.log('Para encerrar: Ctrl + C');
});
