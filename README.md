# 🎮 3DJuegos — Todo sobre videojuegos

**Sitio web inspirado en 3DJuegos.com**

---

## 📋 Descripción del Proyecto

Sitio web que muestra noticias, análisis y reseñas de videojuegos. Inspirado en el diseño y estructura de 3DJuegos.com, con secciones de últimas noticias, análisis detallados y comunidad.

---

## 🗂️ Estructura de Archivos

```
📁 3djuegos/
├── index.html        ← Estructura HTML principal
├── css/
│   └── style.css     ← Estilos inspirados en 3DJuegos.com
├── js/
│   └── app.js        ← Lógica JS para cargar contenido
├── img/              ← Imágenes del sitio
├── prompts_ia.md     ← Prompts utilizados
└── README.md         ← Este archivo
```

---

## ⚙️ Cómo ejecutar en Visual Studio Code

### Opción 1 — Live Server (recomendado)
1. Instalar la extensión **Live Server** en VS Code.
2. Clic derecho sobre `index.html` → **"Open with Live Server"**.
3. Se abre automáticamente en `http://127.0.0.1:5500`.

### Opción 2 — Servidor local Python
```bash
# Python 3
python -m http.server 5500
# Abrir http://localhost:5500
```

---

## 🎨 Diseño

El diseño está inspirado en 3DJuegos.com, con paleta de colores naranja (#f97316) y amarillo (#fbbf24), layout responsive y secciones organizadas.

---

## 📄 Licencia

Este proyecto es educativo y no tiene fines comerciales.

| Campo | Valor |
|-------|-------|
| URL Base | `https://www.freetogame.com/api/games` |
| Proxy CORS | `https://api.allorigins.win/get?url=` |
| Método | `GET` |
| Formato respuesta | `JSON` |
| Documentación | https://www.freetogame.com/api-doc |

**Campos usados por juego:**

| Campo API | Uso en la app |
|-----------|---------------|
| `id` | Identificador único |
| `title` | Nombre del juego |
| `genre` | Categoría / filtro |
| `platform` | Filtro de plataforma |
| `thumbnail` | Imagen de portada |
| `short_description` | Descripción en modal |
| `game_url` | Enlace al juego original |

---

## 📦 Funcionalidades CRUD

| Operación | Descripción |
|-----------|-------------|
| **Crear** | Agregar juegos personalizados (modal "Agregar Juego") |
| **Leer** | Listar juegos desde API + búsqueda + filtros |
| **Actualizar** | Editar reseña y rating de cualquier juego |
| **Eliminar** | Eliminar juego con confirmación (botón ✕ o modal) |

Toda modificación se persiste automáticamente en **LocalStorage** bajo la clave `gamelib_juegos`.

---

## 🤖 Inteligencia Artificial — Claude API

**Modelo:** `claude-sonnet-4-20250514`  
**Endpoint:** `https://api.anthropic.com/v1/messages`

### Uso en la app
- Botón "✨ Generar con IA" en el modal de reseña.
- Genera una reseña de 3-4 oraciones en español basada en título, género y plataforma.
- El texto generado puede editarse antes de guardar.

### Registro de prompts → ver `prompts_ia.md`

---

## 🔒 Seguridad implementada

| Medida | Descripción |
|--------|-------------|
| **Sanitización** | Función `sanitizar()` elimina `< > " ' \`` de todos los inputs |
| **Validación** | Campos obligatorios verificados antes de guardar |
| **Validación URL** | URLs de imagen validadas con `new URL()` |
| **Límites de longitud** | Reseñas max 300 caracteres, títulos max 100 |
| **Manejo de errores** | Try/catch en todos los `fetch`, mensajes claros al usuario |
| **Error de imagen** | Fallback a placeholder con `onerror` |

---

## ✅ Requisitos de la Rúbrica

| Requisito | Estado |
|-----------|--------|
| Componentes funcionales con estado | ✅ Vanilla JS modular con estado global |
| Consumo de API con fetch + loading/error | ✅ `cargarDesdeAPI()` con spinner y mensajes |
| CRUD completo | ✅ Crear, Leer, Actualizar, Eliminar |
| Sincronización API + LocalStorage | ✅ Carga inicial API → persistencia LS |
| Interfaz responsive | ✅ Mobile-first con media queries |
| Colores naranja/amarillo | ✅ Paleta `#f97316` / `#fbbf24` |
| Registro de prompts IA | ✅ Archivo `prompts_ia.md` |
| Mejoras aplicadas con IA | ✅ Reseñas generadas automáticamente |

---

## 🧑‍💻 Autor

**Proyecto:** Biblioteca de Videojuegos  
**Asignatura:** Desarrollo Front End  
**Institución:** INACAP Maipú  
**Año:** 2025
