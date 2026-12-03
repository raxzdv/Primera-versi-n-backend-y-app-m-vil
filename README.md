# App Papas e Hijos - Control Parental (MVP)

App en una sola aplicación para Android e iOS (Expo / React Native) con backend en Node.js + PostgreSQL (Supabase). Padre e hijo usan la MISMA app, diferenciados por rol.

## Archivos incluidos
- `package.json` — dependencias del backend
- `server.js` — backend Express con rutas de auth, vinculación y ubicación
- `schema.sql` — base de datos PostgreSQL (ejecutar en Supabase)
- `.env.example` — variables de entorno (copiar a `.env`)
- `App.js` — app móvil (padre e hijo en una sola app)
- `README.md` — este archivo

## Requisitos
- Node.js instalado
- Cuenta gratuita en [Supabase](https://supabase.com) (PostgreSQL)
- Cuenta gratuita en [Render](https://render.com) o similar para subir el backend
- Expo Go instalado en el celular (para probar la app móvil)

## Pasos para probar

### 1. Base de datos (Supabase)
1. Crea un proyecto en Supabase.
2. Abre el SQL Editor y pega todo el contenido de `schema.sql`.
3. Copia la cadena de conexión (DATABASE_URL).

### 2. Backend (Render)
1. Sube esta carpeta a GitHub.
2. Conecta Render a tu repositorio y crea un "Web Service".
3. Agrega las variables de entorno en Render:
   - `DATABASE_URL`: cadena de conexión de Supabase
   - `JWT_SECRET`: cualquier texto secreto largo
   - `PORT`: 10000
4. Despliega. Render te dará una URL tipo `https://tu-app.onrender.com`.

### 3. App móvil
1. Abre `App.js` y cambia la línea:
   ```js
   const API_URL = 'https://tu-backend.onrender.com';
   ```
   poniendo tu URL real de Render.
2. En una terminal, dentro de esta carpeta:
   ```bash
   npm install
   npx expo install expo-location
   npx expo start
   ```
3. Escanea el código QR con la app **Expo Go** en tu celular.

## Flujo de uso
1. El padre se registra como "Padre".
2. El hijo se registra como "Hijo" e ingresa el ID del padre (código de vinculación) para vincularse.
3. El hijo abre su pantalla y pulsa "Enviar mi ubicación ahora".
4. El padre abre su pantalla y ve la lista de hijos con la última ubicación conocida.
5. Si el hijo apaga el GPS o pierde internet, el padre sigue viendo la **última ubicación guardada** con su fecha y hora.

## Limitaciones importantes (leer antes de usar)
- El hijo puede desinstalar la app en cualquier momento (no hay MDM ni control del dispositivo).
- Esta app NO puede leer búsquedas de Chrome, TikTok, YouTube, WhatsApp ni otras apps.
- Si el teléfono está apagado o sin internet, solo se ve la última ubicación guardada antes de apagarse.
- Requiere el **consentimiento explícito del hijo**.
- Recolectar ubicación de una persona implica cumplir con las leyes de privacidad de tu país.

## Legal
Usa esta app solo con consentimiento y respeta la normativa de protección de datos de tu país.