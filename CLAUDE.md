# Expense Tracker

## Qué es esto

App para dividir gastos entre amigos, similar a Splitwise.

## Herramientas que usamos

- Next.js 14 — el framework web
- Supabase — la base de datos y el login
- Tailwind — los estilos
- Zod — para validar formularios

## Reglas

- Siempre que puedas, procesa la información en el servidor, no en el navegador
- Los formularios deben guardar datos directamente, sin crear rutas intermedias
- Los precios y montos se guardan como números enteros (sin decimales) y se formatean al mostrarlos
- Cada tabla de la base de datos debe tener reglas de acceso para que los usuarios solo vean su propia información
