# 🚀 Decision Engine — Guía de Despliegue y Uso

Motor de decisiones visual con árboles configurables, fórmulas matemáticas, y conexiones a APIs externas.

---

## 📁 Estructura del Proyecto

```
decision-engine/
├── backend/              # API Python (FastAPI)
│   ├── app/
│   │   ├── api/          # Rutas REST
│   │   ├── core/         # Config, DB
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   └── services/     # Motor de ejecución
│   ├── Dockerfile
│   ├── requirements.txt
│   └── railway.toml
├── frontend/             # React + ReactFlow + TypeScript
│   ├── src/
│   │   ├── components/   # UI Components
│   │   ├── stores/       # Zustand state
│   │   ├── types/        # Node types
│   │   └── utils/        # API client
│   ├── Dockerfile
│   └── railway.toml
└── docker-compose.yml    # Para desarrollo local
```

---

## 🖥️ Ejecución Local (Desarrollo)

### Opción 1: Docker Compose (recomendado)

```bash
# 1. Clonar / entrar al directorio
cd decision-engine

# 2. Levantar todo con Docker
docker compose up --build

# Backend: http://localhost:8000
# Frontend: http://localhost:3000
# API Docs: http://localhost:8000/docs
```

### Opción 2: Sin Docker

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate         # En Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env             # Editar VITE_API_URL=http://localhost:8000
npm run dev
```

---

## ☁️ Despliegue en Railway (Free Tier)

Railway ofrece $5 USD/mes gratuitos — suficiente para este proyecto.

### Paso 1: Preparar el repositorio en GitHub

```bash
# En el directorio raíz del proyecto
git init
git add .
git commit -m "Initial commit: Decision Engine"

# Crear repo en github.com y luego:
git remote add origin https://github.com/TU_USUARIO/decision-engine.git
git push -u origin main
```

### Paso 2: Crear cuenta en Railway

1. Ve a **https://railway.app**
2. Haz clic en **"Start a New Project"**
3. Inicia sesión con tu cuenta de **GitHub**
4. Autoriza Railway a acceder a tus repositorios

### Paso 3: Desplegar el Backend

1. En el dashboard de Railway, haz clic en **"New Project"**
2. Selecciona **"Deploy from GitHub repo"**
3. Elige tu repositorio `decision-engine`
4. Cuando pregunte por el directorio raíz, escribe: **`backend`**
5. Railway detectará el `Dockerfile` automáticamente
6. En **Variables** del servicio, agrega:
   ```
   DATABASE_URL = sqlite+aiosqlite:///./data/decision_engine.db
   SECRET_KEY   = tu-clave-secreta-aleatoria-aqui
   DEBUG        = false
   PORT         = 8000
   ```
7. Haz clic en **"Deploy"**
8. Espera que termine. Railway te dará una URL como:
   `https://decision-engine-backend-xxxx.railway.app`
9. Verifica: `https://TU-BACKEND-URL.railway.app/api/v1/health`

### Paso 4: Desplegar el Frontend

1. En el mismo proyecto Railway, haz clic en **"New Service"** → **"GitHub Repo"**
2. Elige el mismo repositorio
3. Directorio raíz: **`frontend`**
4. En **Variables**, agrega:
   ```
   VITE_API_URL = https://TU-BACKEND-URL.railway.app
   PORT         = 80
   ```
5. Haz clic en **"Deploy"**
6. Railway te dará la URL del frontend:
   `https://decision-engine-frontend-xxxx.railway.app`

### Paso 5: Verificar el despliegue

- **Frontend**: `https://TU-FRONTEND-URL.railway.app`
- **API Docs**: `https://TU-BACKEND-URL.railway.app/docs`
- **Health**: `https://TU-BACKEND-URL.railway.app/api/v1/health`

---

## 🔌 Uso de la API REST

### Listar árboles
```bash
GET /api/v1/trees/
```

### Crear árbol
```bash
POST /api/v1/trees/
Content-Type: application/json

{
  "name": "Aprobación de Crédito",
  "description": "Árbol para aprobar o rechazar créditos",
  "nodes": [],
  "edges": []
}
```

### ⚡ Ejecutar árbol (endpoint principal)
```bash
POST /api/v1/execute/{tree_id}
Content-Type: application/json

{
  "variables": {
    "score": 750,
    "income": 80000,
    "debt_ratio": 0.25
  }
}
```

**Respuesta:**
```json
{
  "tree_id": "abc-123",
  "decision": {
    "decision": "approved",
    "credit_limit": "50000",
    "interest_rate": "8.5"
  },
  "execution_path": ["node-1", "node-2", "node-5"],
  "duration_ms": 12.4,
  "success": true
}
```

### Ver historial de ejecuciones
```bash
GET /api/v1/execute/{tree_id}/logs
```

---

## 🧮 Expresiones en Nodos

### Nodo Condición
```python
# Comparaciones
score >= 700
income > 50000 and debt_ratio < 0.4
status == "active"
len(nombre) > 3

# Con funciones
abs(score - 600) < 100
round(income / 12, 2) > 4000
```

### Nodo Fórmula
```python
# Matemáticas
round(score * 0.85 + income / 1000, 2)
sqrt(pow(x, 2) + pow(y, 2))
log10(income) * 100

# Estadísticas
mean([score1, score2, score3])
stdev([val1, val2, val3])

# Variable de salida: el resultado se guarda en la variable configurada
# Ej: output_variable = "credit_score_final"
```

### Nodo API Externa
```
URL: https://api.ejemplo.com/users/{{user_id}}
Método: GET
Headers: {"Accept": "application/json"}

# La respuesta se guarda en la variable configurada
# Ej: output_variable = "user_data"
# Usar en nodos siguientes: {{user_data}}
```

### Nodo Salida (Output Template)
```json
{
  "decision": "approved",
  "score_final": "{{credit_score_final}}",
  "limit": "{{credit_limit}}",
  "timestamp": "{{created_at}}",
  "api_data": "{{user_data}}"
}
```

---

## 🌳 Ejemplo: Árbol de Aprobación de Crédito

```
[INPUT]              Variables: score, income, debt_ratio
     ↓
[FORMULA]            credit_score = round(score * 0.7 + (income/100000) * 30, 2)
     ↓
[API CALL]           GET https://api.creditbureau.com/check/{{score}}
                     output_variable: bureau_data
     ↓
[CONDITION]          credit_score >= 650 and bureau_data.fraud_flag == false
     ├─ TRUE  → [FORMULA] limit = round(income * 0.3, 2)
     │               ↓
     │          [OUTPUT]  {"decision": "approved", "limit": "{{limit}}"}
     │
     └─ FALSE → [OUTPUT]  {"decision": "rejected", "reason": "score insuficiente"}
```

---

## 🔧 Configuración de Base de Datos en Railway

Por defecto usa **SQLite** (archivo local). Para mayor persistencia en Railway:

### Añadir PostgreSQL (gratis en Railway)
1. En tu proyecto Railway → **"New Service"** → **"Database"** → **"PostgreSQL"**
2. Railway crea la DB automáticamente
3. Copia la variable `DATABASE_URL` del servicio PostgreSQL
4. Pégala en las variables del backend, pero cambia el prefijo:
   - De: `postgresql://user:pass@host:5432/db`
   - A: `postgresql+asyncpg://user:pass@host:5432/db`
5. Instala el driver: agrega `asyncpg==0.30.0` a `requirements.txt`
6. Redeploy el backend

---

## 📊 Capacidades del Motor

| Tipo de Nodo  | Descripción                                   |
|---------------|-----------------------------------------------|
| 📥 Entrada    | Define variables de entrada del árbol         |
| 🔀 Condición  | Bifurca True/False con expresiones complejas  |
| 🧮 Fórmula    | Matemáticas: algebra, estadística, cálculo    |
| 🌐 API Externa| GET/POST/PUT a APIs externas con auth         |
| ⚙️ Transformar| Mapeo y transformación de variables           |
| 🔄 Switch     | Bifurcación por múltiples valores             |
| 📤 Salida     | JSON de respuesta configurable con templates  |

---

## ❓ Preguntas Frecuentes

**¿Cómo conecto dos nodos?**
Arrastra desde el punto derecho del nodo origen hasta el punto izquierdo del destino.

**¿Los nodos Condición tienen dos salidas?**
Sí: el punto **verde (T)** es para True, el **rojo (F)** para False.

**¿Puedo usar la respuesta de una API en una condición?**
Sí. Si guardas la API en `api_response`, usa `api_response["status"] == "ok"` en el nodo Condición.

**¿Cuántos nodos puede tener un árbol?**
No hay límite técnico. El motor protege contra loops infinitos (máx. 100 pasos).

**¿Cómo genero la API key para mi aplicación?**
La API no requiere autenticación por defecto. Para producción, añade un middleware de API key en `backend/app/core/config.py`.
