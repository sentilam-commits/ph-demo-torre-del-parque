# PH Demo - Residencial Torre del Parque

Aplicacion web demo para administrar una propiedad horizontal: cuentas de propietarios, pagos por comprobante y comunicados.

## Stack

- React + Vite
- Tailwind CSS
- Supabase: Postgres, Auth y Storage
- Lista para desplegar en Vercel

La app tiene dos botones de ingreso rapido: administrador y propietario. Si no hay variables de Supabase configuradas, corre en modo demo local con datos precargados en `localStorage`.

## Correr localmente

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite, normalmente `http://localhost:5173`.

## Variables de entorno

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Configura:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_DEMO_ADMIN_EMAIL=admin@torreparque.demo
VITE_DEMO_ADMIN_PASSWORD=Demo12345!
VITE_DEMO_OWNER_EMAIL=marcela.diaz@example.com
VITE_DEMO_OWNER_PASSWORD=Demo12345!
```

No hardcodees llaves en el codigo. En Vercel, agrega estas mismas variables en Project Settings > Environment Variables.

## Configurar Supabase

1. Crea un proyecto en Supabase.
2. Abre SQL Editor y ejecuta `supabase/schema.sql`.
3. Ejecuta `supabase/seed-demo.sql`. El seed crea usuarios demo con password `Demo12345!` y datos ficticios.
4. Si tu proyecto no permite insertar directamente en `auth.users`, crea los usuarios desde Authentication > Users, reemplaza los UUID indicados al inicio de `seed-demo.sql`, y vuelve a ejecutar los inserts publicos.
5. Verifica que exista el bucket privado `payment-receipts`. El schema lo crea por SQL, pero tambien puedes crearlo desde Storage si tu proyecto restringe esa operacion.

## Flujo principal de demo

1. Entra como propietario.
2. Revisa el saldo de `Apto 1B`.
3. Registra un pago subiendo una imagen o PDF.
4. Sal y entra como administrador.
5. Abre `Pagos`, revisa el comprobante y aprueba el pago.
6. Vuelve a `Propietarios` o entra como propietario para ver el saldo actualizado y el movimiento confirmado.

## Desplegar en Vercel

```bash
npm run build
```

Luego conecta el repositorio a Vercel y configura las variables de entorno. El free tier es suficiente para esta demo porque el backend vive en Supabase.

## Archivos importantes

- `src/components/AdminDashboard.jsx`: panel interno del administrador.
- `src/components/OwnerPortal.jsx`: portal del propietario.
- `src/lib/localStore.js`: modo demo local.
- `src/lib/supabaseStore.js`: integracion Supabase.
- `supabase/schema.sql`: tablas, RLS, views, funciones y bucket.
- `supabase/seed-demo.sql`: datos ficticios de demostracion.
