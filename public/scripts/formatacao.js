// FUNÇÕES DE FORMATAÇÃO usadas pelas páginas.

// "2026-12-01T01:13:46.489Z" -> "01/12/2026 01:13" (no fuso do dispositivo)
export function formatarData(iso) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

// 7 -> "SOS-0007"
export function formatarCodigo(id) {
  return `SOS-${String(id).padStart(4, '0')}`;
}

// "2026-12-01T01:13:46.489Z" -> "1 de dezembro de 2026 às 01:13"
export function formatarDataCompleta(iso) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return data.toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' });
}

// "Mariana Costa" -> "Mariana"
export function primeiroNome(nome) {
  return String(nome).trim().split(/\s+/)[0] || '';
}

// 135000 (ms) -> "2 min";  8100000 -> "2 h 15 min";  97200000 -> "1 d 3 h"
export function formatarDuracao(ms) {
  const minutos = Math.round(ms / 60000);
  if (minutos < 1) return 'menos de 1 min';
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `${horas} h ${minutos % 60} min`;
  return `${Math.floor(horas / 24)} d ${horas % 24} h`;
}

const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// Data -> "2026-12": chave para agrupar por mês (no fuso do dispositivo).
export function chaveMes(dataOuIso) {
  const d = new Date(dataOuIso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// "2026-12" -> "dez/2026"
export function rotuloMesCurto(chave) {
  const [ano, mes] = chave.split('-');
  return `${MESES_CURTOS[Number(mes) - 1]}/${ano}`;
}

// "2026-12" -> "dezembro de 2026"
export function rotuloMesLongo(chave) {
  const [ano, mes] = chave.split('-').map(Number);
  return new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}
