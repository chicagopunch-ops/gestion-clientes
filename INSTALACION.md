# Instalación — GestiónPro

Tu Mac necesita **3 cosas** para ejecutar la versión completa (API + React). La versión en el navegador (`app.html`) ya funciona sin instalar nada extra.

---

## Resumen rápido

| Herramienta | Para qué | Estado en tu Mac |
|-------------|----------|------------------|
| **Xcode Command Line Tools** | Python, pip, git | Rota o incompleta |
| **Node.js** (incluye npm) | Frontend React | No instalado |
| **Python 3** | Backend FastAPI | Viene con macOS, pero no funciona hasta arreglar CLT |

---

## Paso 1 — Command Line Tools (obligatorio, primero)

Sin esto, Python y Git fallan con `xcrun: invalid active developer path`.

### Opción A — Instalación nueva (recomendada)

1. Abre **Terminal** (Aplicaciones → Utilidades → Terminal).
2. Ejecuta:

```bash
xcode-select --install
```

3. Acepta el diálogo y espera a que termine (puede tardar varios minutos).
4. Verifica:

```bash
xcode-select -p
git --version
python3 --version
```

Deberías ver rutas y versiones sin errores de `xcrun`.

### Opción B — Si ya instalaste pero sigue fallando

```bash
sudo rm -rf /Library/Developer/CommandLineTools
xcode-select --install
```

Cuando termine, reinicia Terminal.

---

## Paso 2 — Node.js (para el frontend React)

Elige **una** opción:

### Opción A — Instalador oficial (más simple)

1. Entra en https://nodejs.org/
2. Descarga la versión **LTS** (recomendada).
3. Instala el `.pkg` con el asistente.
4. Cierra y abre Terminal de nuevo.
5. Verifica:

```bash
node --version
npm --version
```

### Opción B — Homebrew (útil si instalas más herramientas)

Primero instala Homebrew (solo si no lo tienes):

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

Sigue las instrucciones que muestra al final (añadir `brew` al PATH en Apple Silicon).

Luego:

```bash
brew install node
node --version
npm --version
```

---

## Paso 3 — Dependencias del proyecto

Cuando **Paso 1 y 2** funcionen sin errores:

### Backend (API)

```bash
cd ~/Documents/gestion-clientes/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend (React)

```bash
cd ~/Documents/gestion-clientes/frontend
npm install
```

---

## Paso 4 — Arrancar el sistema completo

Abre **dos terminales**:

**Terminal 1 — API (puerto 8000):**

```bash
cd ~/Documents/gestion-clientes/backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 — Web (puerto 5173):**

```bash
cd ~/Documents/gestion-clientes/frontend
npm run dev
```

Abre en el navegador: **http://localhost:5173**

Documentación de la API: **http://127.0.0.1:8000/docs**

---

## Versión simple (sin instalar Python ni Node)

Si solo quieres usar la app ya:

```bash
cd ~/Documents/gestion-clientes
/Applications/Cursor.app/Contents/Resources/app/resources/helpers/node serve.js
```

Abre: **http://127.0.0.1:5173**  
(Datos en el navegador, no requiere backend.)

---

## Problemas frecuentes

| Error | Solución |
|-------|----------|
| `xcrun: invalid active developer path` | Repetir Paso 1 (reinstalar CLT) |
| `npm: command not found` | Instalar Node.js (Paso 2) y reiniciar Terminal |
| `No se pudo conectar con el servidor` en React | Asegúrate de que el backend en el puerto 8000 esté corriendo |
| `permission denied` con pip | Usa el entorno virtual `.venv` como en el Paso 3 |

---

## ¿Qué instalar si solo quieres…?

- **Usar la app ya** → Nada más; usa `app.html` + `serve.js`.
- **Versión profesional con base de datos** → Paso 1 + 2 + 3 + 4.
- **Solo probar la API** → Paso 1 + backend del Paso 3.
