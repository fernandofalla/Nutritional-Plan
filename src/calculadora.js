import fs from 'fs';

const banco = JSON.parse(fs.readFileSync('../data/banco_alimentos.json', 'utf-8'));

export function calcularPorcionesDiarias({ pesoLb, alturaCm, plan = 'original' }) {
  // 1. Si es el plan original, devolvemos las porciones exactas del PDF (2,410 kcal)
  if (plan === 'original') {
    return {
      caloriasObjetivo: banco.metadata.calorias_plan_original,
      porciones: { ...banco.distribucion_original.porciones_totales }
    };
  }

  // 2. Estimación de gasto energético (Fórmula Mifflin-St Jeor base + actividad ligera 1.3)
  const pesoKg = pesoLb / 2.20462;
  const tmb = (10 * pesoKg) + (6.25 * alturaCm) - (5 * 28) + 5;
  const gastoMantenimiento = Math.round(tmb * 1.3);

  // 3. Definir calorías objetivo según el plan
  let caloriasObjetivo = gastoMantenimiento;
  if (plan === 'deficit') {
    // Déficit del 20% con un piso mínimo de seguridad de 1,600 kcal
    caloriasObjetivo = Math.max(1600, Math.round(gastoMantenimiento * 0.80));
  }

  // 4. Proteger grupos clave (Lácteos, Vegetales, Frutas y Carnes)
  const porciones = {
    "1": 2, // Lácteos bajos en grasa (200 kcal)
    "2": 0, // Lácteos enteros
    "3": 7, // Vegetales (245 kcal)
    "4": plan === 'mantenimiento' ? 4 : 3, // Frutas (80 kcal c/u)
    "6": plan === 'mantenimiento' ? 10 : 8 // Carnes (65 kcal c/u)
  };

  // Calcular calorías ya cubiertas por los grupos protegidos
  const kcalFijas = (porciones["1"] * 100) +
                    (porciones["3"] * 35) +
                    (porciones["4"] * 80) +
                    (porciones["6"] * 65);

  const kcalRestantes = Math.max(300, caloriasObjetivo - kcalFijas);

  // 5. Repartir calorías restantes entre Cereales (65%), Grasas (25%) y Azúcares (10%)
  porciones["5"] = Math.max(4, Math.round((kcalRestantes * 0.65) / 75)); // Cereales (75 kcal)
  porciones["7"] = Math.max(3, Math.round((kcalRestantes * 0.25) / 45)); // Grasas (45 kcal)
  porciones["8"] = plan === 'deficit' ? 2 : Math.max(2, Math.round((kcalRestantes * 0.10) / 20)); // Azúcares (20 kcal)

  return {
    caloriasObjetivo,
    porciones
  };
}
