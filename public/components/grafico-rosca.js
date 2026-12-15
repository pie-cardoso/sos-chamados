// COMPONENTE: GRÁFICO DE ROSCA (SVG simples, sem bibliotecas)
// segmentos: [{ valor, classe }]  -> "classe" define a cor no CSS.
// O gráfico é decorativo: os números também aparecem em texto na legenda.

const NS = 'http://www.w3.org/2000/svg';
const RAIO = 15.9155; // com este raio, a circunferência mede exatamente 100

function elemento(nome, atributos) {
  const el = document.createElementNS(NS, nome);
  Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

export function criarRosca(segmentos, total) {
  const svg = elemento('svg', { viewBox: '0 0 42 42', class: 'rosca', 'aria-hidden': 'true', focusable: 'false' });
  svg.appendChild(elemento('circle', { cx: 21, cy: 21, r: RAIO, class: 'rosca__fundo' }));

  let acumulado = 0;
  if (total > 0) {
    segmentos.forEach((seg) => {
      if (seg.valor === 0) return;
      const parte = (seg.valor / total) * 100;
      svg.appendChild(
        elemento('circle', {
          cx: 21,
          cy: 21,
          r: RAIO,
          class: `rosca__segmento ${seg.classe}`,
          'stroke-dasharray': `${parte} ${100 - parte}`,
          'stroke-dashoffset': 25 - acumulado, // começa no topo
        })
      );
      acumulado += parte;
    });
  }

  const numero = elemento('text', { x: 21, y: 21.5, class: 'rosca__numero', 'text-anchor': 'middle' });
  numero.textContent = String(total);
  const rotulo = elemento('text', { x: 21, y: 26, class: 'rosca__rotulo', 'text-anchor': 'middle' });
  rotulo.textContent = 'demandas';
  svg.appendChild(numero);
  svg.appendChild(rotulo);
  return svg;
}
