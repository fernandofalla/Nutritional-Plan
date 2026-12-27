# Generador de Plan Nutricional por Intercambio

Aplicación web responsiva desarrollada con **Node.js, Express y JavaScript Vanilla** que adapta una prescripción dietética clínica a distintos objetivos calóricos y genera menús diarios de 5 tiempos de comida utilizando una lista de intercambio de alimentos.

## Características principales

* **Cálculo calórico dinámico:** Ajusta las porciones diarias según peso (lb), altura (cm) y objetivo (`Déficit calórico`, `Plan Original` o `Mantenimiento`) aplicando la ecuación de Mifflin-St Jeor.
* **Protección de macronutrientes clave:** Mantiene fijas las porciones de proteínas y vegetales en escenarios de déficit calórico, escalando únicamente carbohidratos, grasas y azúcares.
* **Generación inteligente de menús:** Distribuye los alimentos en 5 tiempos (Desayuno, Refacción AM, Almuerzo, Refacción PM y Cena) filtrando por coherencia de horario y evitando repetir ingredientes en un mismo día.
* **Multiplataforma:** Interfaz adaptable lista para ejecutarse tanto en navegador de escritorio como en dispositivos móviles dentro de la red local.

## Estructura del proyecto

```text
Nutritional-Plan/
├── data/
│   └── banco_alimentos.json   # Catálogo estructurado con grupos calóricos y equivalencias
├── src/
│   ├── calculadora.js         # Motor de cálculo energético y escalado de porciones
│   ├── generadorMenu.js       # Algoritmo de selección aleatoria y distribución por horario
│   └── server.js              # Servidor REST con Express
├── public/
│   ├── index.html             # Interfaz de usuario responsiva
│   └── app.js                 # Lógica de cliente y renderizado dinámico
└── package.json
```

## Requisitos e instalación

1. Clona este repositorio:
   ```bash
   git clone https://github.com
   cd Nutritional-Plan
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor:
   ```bash
   node src/server.js
   ```

4. Abre `http://localhost:3000` en tu navegador. *(Para acceder desde tu móvil en la misma red Wi-Fi, utiliza la dirección IPv4 local de tu equipo seguida del puerto `:3000`)*.

## API Endpoints

### `POST /api/menu`
Calcula el requerimiento diario y devuelve un menú estructurado para los 5 tiempos de comida.

**Cuerpo de la petición (JSON):**
```json
{
  "pesoLb": 280,
  "alturaCm": 175,
  "plan": "deficit"
}
```
*Valores permitidos para `plan`: `"original"`, `"deficit"`, `"mantenimiento"`.*
