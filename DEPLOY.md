# Cómo subir GestiónPro a un servidor web

Tu proyecto tiene **dos partes**:

| Parte | Tecnología | Qué hace |
|-------|------------|----------|
| **API** | Python (FastAPI) | Base de datos, clientes, proyectos, contratistas |
| **Web** | React (Vite) | Interfaz en el navegador |

Solo hosting estático (FTP a `public_html`) **no sirve** para la versión completa, porque necesitas ejecutar Python en el servidor.

---

## Opción 1 — VPS o servidor propio (recomendada)

Un VPS (DigitalOcean, Linode, AWS Lightsail, Contabo, etc.) o un servidor Linux con SSH.

### Requisitos en el servidor

- Linux (Ubuntu 22.04+)
- Python 3.9+
- Node.js 18+ (solo para compilar el frontend; puede ser en tu Mac)
- Nginx
- Dominio opcional (ej. `gestion.tudominio.com`)

### Paso A — Preparar el proyecto en tu Mac

```bash
cd ~/Documents/gestion-clientes

# Compilar el frontend (genera frontend/dist/)
cd frontend
npm install
npm run build
cd ..

# Empaquetar (sin node_modules ni .venv)
cd ..
tar czvf gestion-clientes.tar.gz \
  --exclude=node_modules \
  --exclude=.venv \
  --exclude=frontend/node_modules \
  gestion-clientes
```

### Paso B — Subir al servidor

```bash
scp gestion-clientes.tar.gz usuario@TU_SERVIDOR:/home/usuario/
```

En el servidor:

```bash
ssh usuario@TU_SERVIDOR
tar xzvf gestion-clientes.tar.gz
cd gestion-clientes/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Paso C — Probar la API

```bash
cd ~/gestion-clientes/backend
source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Abre `http://IP_DEL_SERVIDOR:8000/api/health` — debe responder `{"status":"ok"}`.

### Paso D — Servicio permanente (systemd)

Crea `/etc/systemd/system/gestionpro-api.service`:

```ini
[Unit]
Description=GestiónPro API
After=network.target

[Service]
User=www-data
WorkingDirectory=/home/usuario/gestion-clientes/backend
Environment="PATH=/home/usuario/gestion-clientes/backend/.venv/bin"
ExecStart=/home/usuario/gestion-clientes/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable gestionpro-api
sudo systemctl start gestionpro-api
```

### Paso E — Nginx (web + API)

Instala Nginx y crea `/etc/nginx/sites-available/gestionpro`:

```nginx
server {
    listen 80;
    server_name gestion.tudominio.com;   # o la IP del servidor

    # Frontend (archivos estáticos)
    root /home/usuario/gestion-clientes/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API
    location /api {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/gestionpro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Paso F — HTTPS (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d gestion.tudominio.com
```

### Base de datos

SQLite guarda el archivo `backend/gestion.db`. Haz copias periódicas:

```bash
cp ~/gestion-clientes/backend/gestion.db ~/backups/gestion-$(date +%F).db
```

---

## Opción 2 — Plataforma en la nube (sin administrar Nginx)

Servicios que ejecutan Python por ti:

| Servicio | Frontend | Backend |
|----------|----------|---------|
| [Render](https://render.com) | Static Site → `frontend/dist` | Web Service → uvicorn |
| [Railway](https://railway.app) | Mismo repo o static | Web Service |
| [Fly.io](https://fly.io) | Dockerfile | Dockerfile |

Flujo típico en **Render**:

1. Sube el repo a **GitHub**.
2. **Static Site**: raíz `frontend`, build `npm install && npm run build`, publish `dist`.
3. **Web Service**: raíz `backend`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. En el frontend, configura la URL de la API (ver sección CORS abajo).

---

## Opción 3 — Solo la versión simple (sin Python)

Si solo necesitas la app en `app.html` (datos en el navegador):

1. Sube `app.html` y `serve.js` a cualquier hosting estático, **o**
2. Renombra `app.html` → `index.html` y súbelo a **Netlify**, **GitHub Pages**, **Cloudflare Pages**.

No hay base de datos central ni varios usuarios compartiendo datos.

---

## CORS y URL de la API en producción

En producción el frontend y la API suelen estar en el **mismo dominio** (Nginx hace de proxy a `/api`). Así no hace falta cambiar código.

Si el frontend está en otro dominio (ej. Netlify) y la API en otro (ej. `api.tudominio.com`), hay que:

1. Añadir el dominio del frontend en `backend/app/main.py` → `allow_origins`.
2. O configurar `VITE_API_URL` en el build del frontend.

Ejemplo build con API externa:

```bash
cd frontend
VITE_API_URL=https://api.tudominio.com npm run build
```

(Requiere ajustar `frontend/src/api/client.ts` para usar `import.meta.env.VITE_API_URL || '/api'`.)

---

## Checklist antes de publicar

- [ ] `npm run build` sin errores
- [ ] API responde en `/api/health`
- [ ] HTTPS activo
- [ ] Copia de seguridad de `gestion.db`
- [ ] Cambiar o quitar datos de demostración si no los quieres en producción
- [ ] Firewall: puertos 80/443 abiertos; el 8000 solo en localhost

---

## Resumen rápido

| Quieres… | Usa… |
|----------|------|
| App completa con base de datos | VPS + Nginx + systemd **o** Render/Railway |
| Probar en tu red local | `uvicorn` + `npm run dev` (como ahora) |
| Demo rápida sin servidor | `app.html` en hosting estático |

Si me dices qué tienes (VPS, cPanel, Render, dominio, etc.), puedo darte los comandos exactos para tu caso.
