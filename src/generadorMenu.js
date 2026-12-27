import fs from 'fs';

const banco = JSON.parse(fs.readFileSync('../data/banco_alimentos.json', 'utf-8'));

// Pesos porcentuales de cada tiempo de comida según la plantilla original
const PROPORCION_TIEMPOS = {
  desayuno: 0.25,
  refaccion_am: 0.06,
  almuerzo: 0.38,
  refaccion_pm: 0.06,
  cena: 0.25
};

function elegirAlimentoAleatorio(grupoId, tiempoComida, usados) {
  const grupo = banco.grupos.find(g => g.id === Number(grupoId));
  if (!grupo) return null;

  // Normalizar 'refaccion_am' y 'refaccion_pm' a 'refaccion' para buscar en el JSON
  const filtroTiempo = tiempoComida.startsWith('refaccion') ? 'refaccion' : tiempoComida;

  // Filtrar alimentos adecuados para ese tiempo de comida
  let candidatos = grupo.alimentos.filter(a => a.tiempos.includes(filtroTiempo));
  if (candidatos.length === 0) candidatos = grupo.alimentos;

  // Evitar repetir alimentos ya elegidos hoy si hay variedad disponible
  const sinRepetir = candidatos.filter(a => !usados.has(a.nombre));
  const pool = sinRepetir.length > 0 ? sinRepetir : candidatos;

  const elegido = pool[Math.floor(Math.random() * pool.length)];
  usados.add(elegido.nombre);
  return elegido;
}

export function generarMenuDiario(porcionesTotales, esPlanOriginal = false) {
  const usadosHoy = new Set();
  const menu = {};

  // Si es el plan original, usamos la distribución exacta del documento; si no, escalamos
  const distribucionTiempos = esPlanOriginal
    ? banco.distribucion_original.tiempos_comida
    : distribuirPorcionesDinamicamente(porcionesTotales);

  for (const [tiempo, gruposAsignados] of Object.entries(distribucionTiempos)) {
    menu[tiempo] = [];

    for (const [grupoId, cantPorciones] of Object.entries(gruposAsignados)) {
      if (cantPorciones <= 0) continue;

      const alimento = elegirAlimentoAleatorio(grupoId, tiempo, usadosHoy);
      const grupoInfo = banco.grupos.find(g => g.id === Number(grupoId));

      if (alimento) {
        const cantidadTotal = Number((alimento.cantidad * cantPorciones).toFixed(2));
        menu[tiempo].push({
          grupo: grupoInfo.nombre,
          porciones: cantPorciones,
          alimento: alimento.nombre,
          medida: `${cantidadTotal} ${alimento.unidad}`
        });
      }
    }
  }

  return menu;
}

function distribuirPorcionesDinamicamente(totales) {
  const tiempos = Object.keys(PROPORCION_TIEMPOS);
  const resultado = { desayuno: {}, refaccion_am: {}, almuerzo: {}, refaccion_pm: {}, cena: {} };

  // Usar la plantilla base para mantener reglas lógicas (ej. frutas en refacciones, carnes en comidas fuertes)
  const plantilla = banco.distribucion_original.tiempos_comida;

  for (const grupoId of Object.keys(totales)) {
    const totalGrupo = totales[grupoId];
    const sumaPlantilla = tiempos.reduce((acc, t) => acc + (plantilla[t][grupoId] || 0), 0);

    if (sumaPlantilla === 0 || totalGrupo === 0) {
      tiempos.forEach(t => (resultado[t][grupoId] = 0));
      continue;
    }

    let asignadas = 0;
    tiempos.forEach((t, index) => {
      if (index === tiempos.length - 1) {
        // El último tiempo (cena) absorbe el residuo para que la suma sea exacta
        resultado[t][grupoId] = Math.max(0, totalGrupo - asignadas);
      } else {
        const peso = (plantilla[t][grupoId] || 0) / sumaPlantilla;
        const val = Math.round(totalGrupo * peso);
        resultado[t][grupoId] = val;
        asignadas += val;
      }
    });
  }

  return resultado;
}
