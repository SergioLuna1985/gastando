# Gastando: notas para agentes

## Desarrollo y verificación

- Monorepo npm con workspaces `backend` y `frontend`. Desde la raíz: `npm install`, `npm run dev` o `npm run build`. La compilación del backend solo verifica tipos; la del frontend ejecuta TypeScript y Vite. Para verificar uno: `npm run build -w backend` o `npm run build -w frontend`.
- No hay scripts de tests ni lint configurados. Las operaciones de migración y seed requieren PostgreSQL y `DATABASE_URL`.
- En desarrollo local, copiar `.env.example` a `backend/.env`: los scripts del workspace backend se ejecutan desde ese directorio y allí carga dotenv. Ejecutar `npm run db:migrate`, luego `npm run seed`, antes de `npm run dev`.
- Docker Compose usa `.env` en la raíz, espera a PostgreSQL y ejecuta migración y seed al iniciar el backend. El `docker-compose.yml` actual no declara un volumen nombrado para la base; el contenedor existente usa un volumen anónimo. Comprobar los montajes reales con `docker inspect` antes de actuar y no asumir que existe o se usa `postgres_data`.
- No eliminar ni recrear el contenedor de PostgreSQL ni sus volúmenes sin identificar dónde están los datos, verificar una copia de seguridad y contar con autorización. No ejecutar `docker compose down -v` ni eliminar volúmenes sin autorización. Antes de configurar un volumen nombrado, respaldar el volumen actual y planificar la migración y verificación de los datos. Para detalles de arranque y credenciales de desarrollo, consultar también `README.md` y `docker-compose.yml`, verificando que coincidan con la configuración efectiva.
- Tras cambiar `backend/src/schema.ts`, generar migraciones con `npm run db:generate`; Drizzle guarda SQL y metadatos en `backend/drizzle`. `npm run db:migrate` aplica esas migraciones, no genera otras.

## Arquitectura y reglas importantes

- `backend/src/index.ts` configura Hono y monta `routes/`; los manejadores y consultas están en `controllers/`, y los controles de sesión, origen y rol en `middleware/auth.ts`. `backend/src/auth.ts` configura Better Auth y deshabilita el registro público. Las tablas de autenticación y de la aplicación comparten `backend/src/schema.ts`.
- `frontend/src/main.tsx` inicia la aplicación; las pantallas, componentes y utilidades están en `pages/`, `components/` y `lib/`. Vite redirige `/api` al backend; `API_PROXY_TARGET` cambia el destino dentro de Docker. Los cambios de URL deben coordinarse con `FRONTEND_URL`, `BETTER_AUTH_URL` y los orígenes permitidos.
- Los importes de API y base son **centavos enteros**, no pesos decimales. La fecha del gasto es una fecha de calendario independiente de la fecha de registro; el mes actual se calcula en `America/Argentina/Buenos_Aires`.
- La lista personal devuelve los últimos cinco gastos por fecha de registro sin filtro mensual. Reportes filtra por fecha del gasto; ofrece mes, año o los 12 meses completos anteriores al mes de referencia, sin borrar datos históricos. Editar o borrar gastos está restringido al propietario. Eliminar una categoría la desactiva para conservar las referencias históricas.
- Las agrupaciones de gastos son opcionales y las gestionan los administradores. Al desactivarlas se conservan sus gastos y reportes; la vista de Reportes permite filtrar por integrante y agrupación y muestra el histórico completo de la agrupación seleccionada.
- Los gastos fijos son compartidos y los administran los administradores. Cada pago es un gasto del usuario que lo registra; el índice único por ítem y mes impide duplicados también al editar la fecha. Al borrar un pago se libera ese mes. La fecha habitual aporta el día de vencimiento, con excepciones mensuales compartidas y ajuste al último día de meses más cortos. Desactivar un ítem conserva los pagos.
- El seed crea categorías solo si la tabla está vacía y crea el administrador solo si el correo configurado no existe; cambiar las variables de administrador no actualiza una cuenta ya creada.
