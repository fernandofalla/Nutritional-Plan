import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { calcularPorcionesDiarias } from './calculadora.js';
import { generarMenuDiario } from './generadorMenu.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.post('/api/menu', (req, res) => {
  const { pesoLb, alturaCm, plan } = req.body;

  if (!pesoLb || !alturaCm) {
    return res.status(400).json({ error: 'Peso y altura son requeridos' });
  }

  const calculo = calcularPorcionesDiarias({
    pesoLb: Number(pesoLb),
    alturaCm: Number(alturaCm),
    plan: plan || 'original'
  });

  const menu = generarMenuDiario(calculo.porciones, plan === 'original');

  res.json({
    caloriasObjetivo: calculo.caloriasObjetivo,
    porciones: calculo.porciones,
    menu
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
