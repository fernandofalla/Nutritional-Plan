const NOMBRES_TIEMPOS = {
  desayuno: 'Desayuno',
  refaccion_am: 'Refacción AM',
  almuerzo: 'Almuerzo',
  refaccion_pm: 'Refacción PM',
  cena: 'Cena'
};

document.getElementById('formPlan').addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    pesoLb: document.getElementById('pesoLb').value,
    alturaCm: document.getElementById('alturaCm').value,
    plan: document.getElementById('plan').value
  };

  const res = await fetch('/api/menu', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  renderizarMenu(data);
});

function renderizarMenu(data) {
  document.getElementById('resultado').style.display = 'block';
  document.getElementById('kcalBadge').textContent = `Meta: ${data.caloriasObjetivo} kcal`;

  const contenedor = document.getElementById('contenedorComidas');
  contenedor.innerHTML = '';

  for (const [clave, items] of Object.entries(data.menu)) {
    if (!items || items.length === 0) continue;

    const card = document.createElement('div');
    card.className = 'comida-card';

    const listaHtml = items.map(item => `
      <li>
        <div>
          <strong>${item.alimento}</strong>
          <span class="grupo-tag">${item.grupo} (${item.porciones} porc.)</span>
        </div>
        <span class="medida">${item.medida}</span>
      </li>
    `).join('');

    card.innerHTML = `
      <h3 class="comida-titulo">${NOMBRES_TIEMPOS[clave] || clave}</h3>
      <ul class="item-lista">${listaHtml}</ul>
    `;
    contenedor.appendChild(card);
  }
}
