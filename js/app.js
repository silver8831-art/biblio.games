/**
 * app.js - Biblioteca de Videojuegos
 * Sumativa 3 · Front End INACAP Maipú
 * 
 * API: https://www.freetogame.com/api/games (vía proxy CORS)
 * CRUD completo con LocalStorage
 * IA: Anthropic Claude API (generación de reseñas)
 */

// =========================================
// CONSTANTES
// =========================================
const API_URL      = "https://www.freetogame.com/api/games";
const PROXY_URL    = "https://api.allorigins.win/get?url=";
const LS_KEY       = "gamelib_juegos";
const LS_CART      = "gamelib_carrito";
const LS_USERS     = "gamelib_usuarios";
const LS_ACTIVE    = "gamelib_usuario_activo";
const MAX_DESC     = 300;

// =========================================
// ESTADO GLOBAL
// =========================================
let juegos            = [];       // Array principal de juegos
let juegoActivo       = null;     // Juego abierto en modal
let ratingActivo      = 0;        // Rating seleccionado en modal
let vistaActual       = "grid";   // "grid" | "list"
let plataformaFiltro  = "todos";
let carrito           = [];
let usuarios          = [];
let usuarioActivo     = null;
let triviaCategoriaActual = "Juegos";

const noticias = [
  { id: 1, title: "Anuncio de nuevo juego AAA", image: "https://images.pexels.com/photos/845277/pexels-photo-845277.jpeg", excerpt: "Repasamos el lanzamiento, novedades y fecha de salida.", category: "Lanzamiento" },
  { id: 2, title: "Meta y estrategia en shooters", image: "https://images.pexels.com/photos/442576/pexels-photo-442576.jpeg", excerpt: "Las mejores armas y tácticas de la temporada.", category: "Shooter" },
  { id: 3, title: "Impacto de la IA en videojuegos", image: "https://images.pexels.com/photos/48604/pexels-photo-48604.jpeg", excerpt: "Cómo la IA está cambiando el diseño de niveles.", category: "Tech" }
];

const reviews = [
  { id: 1, title: "Reseña: Battle Runner", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420", excerpt: "Un shooter ágil con historia interesante y buen rendimiento.", score: 8.5 },
  { id: 2, title: "Reseña: Mythic Quest", image: "https://images.unsplash.com/photo-1524347423204-74d91300c6c6", excerpt: "RPG narrativo con combates sólidos y mundo abierto.", score: 9.0 }
];

const galeria = [
  { id: 1, title: "Captura épica de acción", image: "https://images.pexels.com/photos/442576/pexels-photo-442576.jpeg" },
  { id: 2, title: "Escena retro en 8-bit", image: "https://images.pexels.com/photos/240040/pexels-photo-240040.jpeg" },
  { id: 3, title: "Velocidad y adrenalina", image: "https://images.pexels.com/photos/1200307/pexels-photo-1200307.jpeg" }
];

const guias = [
  { id: 1, title: "Guía para principiantes", excerpt: "Todo lo que debes saber para empezar con tu primer RPG.", tag: "Guía" },
  { id: 2, title: "Trucos ocultos del último shooter", excerpt: "Descubre las mecánicas secretas y cómo explotarlas.", tag: "Trucos" },
  { id: 3, title: "Configuración ideal en PC", excerpt: "Ajustes recomendados para rendimiento y gráficos.", tag: "Tech" }
];

const tienda = [
  { id: 1, name: "Cyber Maze", price: 24.99, image: "https://images.unsplash.com/photo-1511512578047-dfb367046420" },
  { id: 2, name: "Space Clash", price: 19.99, image: "https://images.unsplash.com/photo-1524347423204-74d91300c6c6" },
  { id: 3, name: "Rogue Quest", price: 29.99, image: "https://images.unsplash.com/photo-1200307/pexels-photo-1200307.jpeg" }
];

const triviaCategorias = {
  Juegos: [
    { id: 1, q: "¿En qué juego aparece el personaje Mario?", options: ["Super Mario Bros", "Sonic the Hedgehog", "Halo", "The Witcher"], answer: 0 },
    { id: 2, q: "¿Qué género es un MOBA?", options: ["Shoot 'em up", "Multiplayer Online Battle Arena", "RPG", "Puzzle"], answer: 1 }
  ],
  Tech: [
    { id: 3, q: "¿Qué significa GPU?", options: ["General Processing Unit", "Graphics Processing Unit", "Global Performance Unit", "Gaming Processing Unit"], answer: 1 },
    { id: 4, q: "¿Qué resolución es 4K?", options: ["3840x2160", "1920x1080", "1280x720", "2560x1440"], answer: 0 }
  ],
  Series: [
    { id: 5, q: "¿En qué serie aparece un gremio llamado Geralt?", options: ["The Witcher", "Stranger Things", "Black Mirror", "The Mandalorian"], answer: 0 },
    { id: 6, q: "¿Cuál es la plataforma de la serie Arcane?", options: ["Netflix", "Disney+", "HBO", "Prime Video"], answer: 0 }
  ]
};

// =========================================
// UTILIDADES: Sanitización y validación
// =========================================
/**
 * Elimina caracteres peligrosos para prevenir XSS.
 * @param {string} str
 * @param {number} [max=300]
 * @returns {string}
 */
function sanitizar(str, max = 300) {
  return String(str)
    .replace(/[<>"'`]/g, "")
    .trim()
    .slice(0, max);
}

/** Valida que una URL tenga formato correcto */
function esURLValida(url) {
  if (!url) return true; // opcional
  try { new URL(url); return true; } catch { return false; }
}

// =========================================
// LOCALSTORAGE (Persistencia)
// =========================================
function guardarLS() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(juegos));
  } catch (e) {
    mostrarToast("⚠️ Error al guardar en LocalStorage");
  }
}

function cargarLS() {
  try {
    const data = localStorage.getItem(LS_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(LS_CART, JSON.stringify(carrito));
  } catch (e) {
    mostrarToast("⚠️ Error al guardar el carrito");
  }
}

function cargarCarrito() {
  try {
    const data = localStorage.getItem(LS_CART);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function guardarUsuarios() {
  try {
    localStorage.setItem(LS_USERS, JSON.stringify(usuarios));
  } catch (e) {
    mostrarToast("⚠️ Error al guardar usuarios");
  }
}

function cargarUsuarios() {
  try {
    const data = localStorage.getItem(LS_USERS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function guardarUsuarioActivo() {
  try {
    localStorage.setItem(LS_ACTIVE, JSON.stringify(usuarioActivo));
  } catch (e) {
    console.error(e);
  }
}

function cargarUsuarioActivo() {
  try {
    const data = localStorage.getItem(LS_ACTIVE);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function renderizarNoticias() {
  const grid = document.getElementById("newsGrid");
  if (!grid) return;
  grid.innerHTML = noticias.map(n => `
    <article class="news-card">
      <img src="${n.image}" alt="${n.title}" />
      <div class="card-body">
        <span class="badge-plat">${n.category}</span>
        <h3>${n.title}</h3>
        <p>${n.excerpt}</p>
      </div>
    </article>
  `).join("");
}

function renderizarResenas() {
  const grid = document.getElementById("reviewsGrid");
  if (!grid) return;
  grid.innerHTML = reviews.map(r => `
    <article class="news-card">
      <img src="${r.image}" alt="${r.title}" />
      <div class="card-body">
        <span class="badge-plat">Puntaje ${r.score}</span>
        <h3>${r.title}</h3>
        <p>${r.excerpt}</p>
      </div>
    </article>
  `).join("");
}

function renderizarGaleria() {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  grid.innerHTML = galeria.map(item => `
    <article class="gallery-card">
      <img src="${item.image}" alt="${item.title}" />
      <div class="card-body">
        <h3>${item.title}</h3>
      </div>
    </article>
  `).join("");
}

function renderizarGuias() {
  const grid = document.getElementById("guidesGrid");
  if (!grid) return;
  grid.innerHTML = guias.map(item => `
    <article class="guide-card">
      <div class="card-body">
        <span class="badge-plat">${item.tag}</span>
        <h3>${item.title}</h3>
        <p>${item.excerpt}</p>
      </div>
    </article>
  `).join("");
}

function renderizarTienda() {
  const grid = document.getElementById("storeGrid");
  if (!grid) return;
  grid.innerHTML = tienda.map(item => `
    <article class="store-card">
      <img src="${item.image}" alt="${item.name}" />
      <div class="card-body">
        <span class="badge-plat">$${item.price.toFixed(2)}</span>
        <h3>${item.name}</h3>
        <div class="card-actions">
          <button class="btn-primary" onclick="agregarAlCarrito(${item.id})">Agregar al carrito</button>
        </div>
      </div>
    </article>
  `).join("");
}

function seleccionarTrivia(categoria) {
  triviaCategoriaActual = categoria;
  document.querySelectorAll('.trivia-controls button').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === categoria);
  });
  renderizarTrivia();
}

function renderizarTrivia() {
  const box = document.getElementById("triviaContent");
  if (!box) return;
  const preguntas = triviaCategorias[triviaCategoriaActual] || [];
  if (preguntas.length === 0) {
    box.innerHTML = '<p>No hay preguntas disponibles.</p>';
    return;
  }
  box.innerHTML = preguntas.map((pregunta, index) => `
    <div class="trivia-question">
      <h3>${index + 1}. ${pregunta.q}</h3>
      ${pregunta.options.map((opt, optIndex) => `
        <label>
          <input type="radio" name="trivia-${pregunta.id}" value="${optIndex}" onchange="verificarTrivia(${pregunta.id}, ${optIndex})" />
          ${opt}
        </label>
      `).join("")}
    </div>
  `).join("");
}

function verificarTrivia(id, respuesta) {
  const pregunta = Object.values(triviaCategorias).flat().find(p => p.id === id);
  if (!pregunta) return;
  const correcto = pregunta.answer === respuesta;
  mostrarToast(correcto ? "✅ Respuesta correcta" : "❌ Respuesta incorrecta");
}

function abrirCarrito() {
  actualizarCarritoUI();
  abrirModal('modalCarrito');
}

function agregarAlCarrito(itemId) {
  const item = tienda.find(i => i.id === itemId);
  if (!item) return;
  const existente = carrito.find(i => i.id === itemId);
  if (existente) {
    existente.qty += 1;
  } else {
    carrito.push({ ...item, qty: 1 });
  }
  guardarCarrito();
  actualizarCarritoUI();
  mostrarToast(`🛒 ${item.name} añadido al carrito`);
}

function eliminarDelCarrito(itemId) {
  carrito = carrito.filter(item => item.id !== itemId);
  guardarCarrito();
  actualizarCarritoUI();
}

function checkoutCarrito() {
  if (carrito.length === 0) {
    mostrarToast('El carrito está vacío');
    return;
  }
  carrito = [];
  guardarCarrito();
  actualizarCarritoUI();
  mostrarToast('✅ Compra finalizada. Gracias por tu pedido');
  cerrarModal('modalCarrito');
}

function actualizarCarritoUI() {
  const cartItems = document.getElementById('cartItems');
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');
  if (!cartItems || !cartCount || !cartTotal) return;

  cartCount.textContent = carrito.reduce((sum, item) => sum + item.qty, 0);
  cartTotal.textContent = `$${carrito.reduce((sum, item) => sum + item.qty * item.price, 0).toFixed(2)}`;

  if (carrito.length === 0) {
    cartItems.innerHTML = '<p>Tu carrito está vacío.</p>';
    return;
  }

  cartItems.innerHTML = carrito.map(item => `
    <div class="cart-item">
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div>${item.qty} x $${item.price.toFixed(2)}</div>
      </div>
      <div class="cart-item-actions">
        <button onclick="eliminarDelCarrito(${item.id})">Quitar</button>
      </div>
    </div>
  `).join('');
}

function abrirCuentaModal() {
  switchAuthTab('login');
  actualizarCuentaUI();
  abrirModal('modalCuenta');
}

function switchAuthTab(tipo) {
  document.getElementById('authTabLogin').classList.toggle('active', tipo === 'login');
  document.getElementById('authTabRegister').classList.toggle('active', tipo === 'register');
  document.getElementById('authTabRecover').classList.toggle('active', tipo === 'recover');
  document.getElementById('loginPanel').classList.toggle('hidden', tipo !== 'login');
  document.getElementById('registerPanel').classList.toggle('hidden', tipo !== 'register');
  document.getElementById('recoverPanel').classList.toggle('hidden', tipo !== 'recover');
}

function iniciarSesion() {
  const email = sanitizar(document.getElementById('loginEmail').value.toLowerCase());
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) {
    mostrarToast('Completa email y clave');
    return;
  }
  const user = usuarios.find(u => u.email === email && u.password === password);
  if (!user) {
    mostrarToast('Email o clave incorrectos');
    return;
  }
  usuarioActivo = { email: user.email };
  guardarUsuarioActivo();
  actualizarCuentaUI();
  mostrarToast('✅ Sesión iniciada');
  cerrarModal('modalCuenta');
}

function registrarUsuario() {
  const email = sanitizar(document.getElementById('registerEmail').value.toLowerCase());
  const password = document.getElementById('registerPassword').value;
  const confirm = document.getElementById('registerConfirm').value;
  if (!email || !password || !confirm) {
    mostrarToast('Completa todos los campos');
    return;
  }
  if (password !== confirm) {
    mostrarToast('Las contraseñas no coinciden');
    return;
  }
  if (usuarios.some(u => u.email === email)) {
    mostrarToast('Email ya registrado');
    return;
  }
  usuarios.push({ email, password });
  guardarUsuarios();
  usuarioActivo = { email };
  guardarUsuarioActivo();
  actualizarCuentaUI();
  mostrarToast('✅ Usuario creado');
  cerrarModal('modalCuenta');
}

function recuperarClave() {
  const email = sanitizar(document.getElementById('recoverEmail').value.toLowerCase());
  const password = document.getElementById('recoverPassword').value;
  if (!email || !password) {
    mostrarToast('Completa el email y la nueva clave');
    return;
  }
  const user = usuarios.find(u => u.email === email);
  if (!user) {
    mostrarToast('Email no registrado');
    return;
  }
  user.password = password;
  guardarUsuarios();
  mostrarToast('✅ Clave actualizada');
  switchAuthTab('login');
}

function actualizarCuentaUI() {
  const status = document.getElementById('accountStatus');
  if (!status) return;
  if (usuarioActivo) {
    status.textContent = `Sesión: ${usuarioActivo.email}`;
    status.classList.remove('hidden');
  } else {
    status.textContent = '';
    status.classList.add('hidden');
  }
}

// =========================================
// CARGA INICIAL
// =========================================
window.addEventListener("DOMContentLoaded", () => {
  usuarios = cargarUsuarios() || [];
  usuarioActivo = cargarUsuarioActivo();
  carrito = cargarCarrito() || [];

  const local = cargarLS();
  if (local && local.length > 0) {
    juegos = local;
    renderizarGrilla(juegos);
    actualizarStats();
    ocultarLoading();
    mostrarToast("📂 Juegos cargados desde memoria local");
  } else {
    cargarDesdeAPI();
  }

  renderizarNoticias();
  renderizarResenas();
  renderizarGaleria();
  renderizarGuias();
  renderizarTienda();
  seleccionarTrivia(triviaCategoriaActual);
  actualizarCarritoUI();
  actualizarCuentaUI();
});

/** Carga juegos desde la API de FreeToGame usando proxy CORS */
async function cargarDesdeAPI() {
  mostrarLoading(true);
  ocultarError();

  try {
    const url = `${PROXY_URL}${encodeURIComponent(API_URL)}`;
    const res = await fetch(url);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const wrapper = await res.json();
    const data    = JSON.parse(wrapper.contents);

    if (!Array.isArray(data)) throw new Error("Formato de API inesperado");

    // Tomamos los primeros 48 juegos y los mapeamos
    juegos = data.slice(0, 48).map(g => ({
      id:                g.id,
      title:             g.title,
      genre:             g.genre,
      platform:          g.platform,
      thumbnail:         g.thumbnail,
      short_description: g.short_description,
      game_url:          g.game_url || "",
      review:            "",
      rating:            0,
      isCustom:          false
    }));

    guardarLS();
    renderizarGrilla(juegos);
    actualizarStats();
    mostrarToast("✅ Catálogo cargado desde API · " + juegos.length + " juegos");

  } catch (err) {
    console.error("Error API:", err);
    mostrarError("No se pudo conectar con la API de FreeToGame. " + err.message);

    // Fallback: si hay datos previos en LS, usarlos
    const prev = cargarLS();
    if (prev && prev.length > 0) {
      juegos = prev;
      renderizarGrilla(juegos);
      actualizarStats();
      mostrarToast("⚠️ Usando datos guardados previamente");
    }
  } finally {
    mostrarLoading(false);
  }
}

// =========================================
// RENDER GRILLA
// =========================================
function renderizarGrilla(lista) {
  const grid = document.getElementById("gamesGrid");
  grid.innerHTML = "";

  if (lista.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:3rem 0;">
      <div style="font-size:3rem">🎯</div>
      <p>No se encontraron juegos con ese filtro.</p>
    </div>`;
    document.getElementById("contadorJuegos").textContent = "0 juegos";
    return;
  }

  document.getElementById("contadorJuegos").textContent = lista.length + " juego" + (lista.length !== 1 ? "s" : "");

  lista.forEach(juego => {
    const card = crearTarjeta(juego);
    grid.appendChild(card);
  });
}

/** Crea un elemento DOM de tarjeta de juego */
function crearTarjeta(juego) {
  const div = document.createElement("div");
  div.className = "game-card";
  div.setAttribute("data-id", juego.id);

  const estrellas = generarEstrellas(juego.rating, false);
  const reviewTxt = juego.review
    ? `<p class="card-review-text">"${juego.review}"</p>`
    : `<p class="card-review-text" style="color:#475569">Sin reseña</p>`;
  const badgeCustom = juego.isCustom ? `<span class="card-badge-custom">Custom</span>` : "";
  const imgSrc = juego.thumbnail || "https://via.placeholder.com/300x150/1a1a1a/f97316?text=Sin+Imagen";

  div.innerHTML = `
    <div class="card-img-wrap">
      <img src="${imgSrc}" alt="${juego.title}" 
           onerror="this.src='https://via.placeholder.com/300x150/1a1a1a/f97316?text=Sin+Imagen'" />
      <span class="card-badge-genero">${juego.genre}</span>
      ${badgeCustom}
    </div>
    <div class="card-body">
      <div class="card-title" title="${juego.title}">${juego.title}</div>
      <div class="card-plat">💻 ${juego.platform}</div>
      <div class="card-stars">${estrellas}</div>
      ${reviewTxt}
      <div class="card-actions">
        <button class="card-btn card-btn-ver"    onclick="abrirDetalle(${juego.id})">Ver</button>
        <button class="card-btn card-btn-editar" onclick="abrirDetalle(${juego.id})">Reseñar</button>
        <button class="card-btn card-btn-del"    onclick="confirmarEliminar(${juego.id}, event)">✕</button>
      </div>
    </div>
  `;
  return div;
}

/** Genera HTML de estrellas */
function generarEstrellas(rating, interactivo = false, id = null) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    const clase = i <= rating ? "activa" : "";
    const onclick = interactivo ? `onclick="setRating(${i})"` : "";
    html += `<span class="${clase}" ${onclick}>★</span>`;
  }
  return html;
}

// =========================================
// FILTROS Y BÚSQUEDA
// =========================================
function filtrarJuegos() {
  const busqueda = sanitizar(document.getElementById("globalSearch").value.toLowerCase(), 100);
  const genero   = document.getElementById("filtroGenero").value;
  const orden    = document.getElementById("filtroOrden").value;

  let resultado = juegos.filter(j => {
    const matchBusq = j.title.toLowerCase().includes(busqueda) ||
                      j.genre.toLowerCase().includes(busqueda);
    const matchGenero = !genero || j.genre === genero;
    const matchPlat   = plataformaFiltro === "todos" ||
                        j.platform.toLowerCase().includes(plataformaFiltro.toLowerCase());
    return matchBusq && matchGenero && matchPlat;
  });

  // Ordenar
  if (orden === "titulo")  resultado.sort((a, b) => a.title.localeCompare(b.title));
  if (orden === "genero")  resultado.sort((a, b) => a.genre.localeCompare(b.genre));
  if (orden === "rating")  resultado.sort((a, b) => b.rating - a.rating);

  renderizarGrilla(resultado);
}

function filtrarPlataforma(plat, btn) {
  plataformaFiltro = plat;
  document.querySelectorAll(".plat-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  filtrarJuegos();
}

// =========================================
// CRUD - LEER (Modal detalle)
// =========================================
function abrirDetalle(id) {
  juegoActivo = juegos.find(j => j.id == id);
  if (!juegoActivo) return;

  // Poblar modal
  document.getElementById("detImg").src       = juegoActivo.thumbnail || "https://via.placeholder.com/580x220/1a1a1a/f97316?text=Sin+Imagen";
  document.getElementById("detImg").alt       = juegoActivo.title;
  document.getElementById("detTitulo").textContent = juegoActivo.title;
  document.getElementById("detGenero").textContent = juegoActivo.genre;
  document.getElementById("detPlataforma").textContent = juegoActivo.platform;
  document.getElementById("detDesc").textContent = juegoActivo.short_description || "Sin descripción.";
  document.getElementById("detReview").value  = juegoActivo.review || "";
  document.getElementById("charCount").textContent = (juegoActivo.review || "").length + `/${MAX_DESC}`;

  // Badge custom
  const badgeCustom = document.getElementById("detCustom");
  juegoActivo.isCustom ? badgeCustom.classList.remove("hidden") : badgeCustom.classList.add("hidden");

  // Estrellas interactivas
  ratingActivo = juegoActivo.rating || 0;
  renderizarEstrellas();

  // Limpiar errores IA
  document.getElementById("aiError").classList.add("hidden");
  document.getElementById("aiLoading").classList.add("hidden");

  abrirModal("modalDetalle");
}

// Contador de caracteres en textarea
document.addEventListener("DOMContentLoaded", () => {
  const ta = document.getElementById("detReview");
  if (ta) {
    ta.addEventListener("input", () => {
      document.getElementById("charCount").textContent = ta.value.length + `/${MAX_DESC}`;
    });
  }
});

function renderizarEstrellas() {
  const cont = document.getElementById("estrellasInput");
  cont.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const span = document.createElement("span");
    span.textContent = "★";
    span.className = i <= ratingActivo ? "activa" : "";
    span.addEventListener("click", () => setRating(i));
    span.addEventListener("mouseover", () => previewRating(i));
    span.addEventListener("mouseout", () => renderizarEstrellas());
    cont.appendChild(span);
  }
}

function previewRating(n) {
  const spans = document.querySelectorAll("#estrellasInput span");
  spans.forEach((s, i) => { s.className = i < n ? "activa" : ""; });
}

function setRating(n) {
  ratingActivo = n;
  renderizarEstrellas();
}

// =========================================
// CRUD - ACTUALIZAR (Guardar reseña)
// =========================================
function guardarResena() {
  if (!juegoActivo) return;

  const rawReview = document.getElementById("detReview").value;
  const review    = sanitizar(rawReview, MAX_DESC);

  if (!review) {
    mostrarToast("⚠️ Escribe una reseña antes de guardar");
    return;
  }
  if (ratingActivo === 0) {
    mostrarToast("⚠️ Selecciona al menos 1 estrella");
    return;
  }

  // Actualizar en array
  juegos = juegos.map(j =>
    j.id == juegoActivo.id ? { ...j, review, rating: ratingActivo } : j
  );
  guardarLS();
  renderizarGrilla(aplicarFiltrosActuales());
  actualizarStats();
  cerrarModal("modalDetalle");
  mostrarToast("✅ Reseña guardada correctamente");
}

// =========================================
// CRUD - CREAR (Agregar juego)
// =========================================
function abrirModalAgregar() {
  // Limpiar form
  ["addTitulo", "addGenero", "addPlataforma", "addImagen", "addDesc"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = id === "addPlataforma" ? "PC (Windows)" : "";
  });
  ["errTitulo", "errGenero"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  abrirModal("modalAgregar");
}

function agregarJuego() {
  let valido = true;

  const titulo    = document.getElementById("addTitulo").value.trim();
  const genero    = document.getElementById("addGenero").value.trim();
  const plataforma= document.getElementById("addPlataforma").value.trim() || "PC (Windows)";
  const imagen    = document.getElementById("addImagen").value.trim();
  const desc      = document.getElementById("addDesc").value.trim();

  // Validar
  const errTitulo = document.getElementById("errTitulo");
  const errGenero = document.getElementById("errGenero");

  if (!titulo) {
    errTitulo.textContent = "El título es obligatorio";
    valido = false;
  } else { errTitulo.textContent = ""; }

  if (!genero) {
    errGenero.textContent = "El género es obligatorio";
    valido = false;
  } else { errGenero.textContent = ""; }

  if (imagen && !esURLValida(imagen)) {
    mostrarToast("⚠️ La URL de imagen no es válida");
    return;
  }

  if (!valido) return;

  const nuevo = {
    id:                "custom_" + Date.now(),
    title:             sanitizar(titulo, 100),
    genre:             sanitizar(genero, 50),
    platform:          sanitizar(plataforma, 60),
    thumbnail:         imagen,
    short_description: sanitizar(desc, 200),
    game_url:          "",
    review:            "",
    rating:            0,
    isCustom:          true
  };

  juegos.unshift(nuevo);
  guardarLS();
  renderizarGrilla(aplicarFiltrosActuales());
  actualizarStats();
  cerrarModal("modalAgregar");
  mostrarToast("🎮 Juego agregado a tu biblioteca");
}

// =========================================
// CRUD - ELIMINAR
// =========================================
function confirmarEliminar(id, event) {
  event.stopPropagation();
  if (confirm("¿Eliminar este juego de tu biblioteca?")) {
    eliminarPorId(id);
  }
}

function eliminarJuego() {
  if (!juegoActivo) return;
  if (!confirm(`¿Eliminar "${juegoActivo.title}" de tu biblioteca?`)) return;
  eliminarPorId(juegoActivo.id);
  cerrarModal("modalDetalle");
}

function eliminarPorId(id) {
  juegos = juegos.filter(j => j.id != id);
  guardarLS();
  renderizarGrilla(aplicarFiltrosActuales());
  actualizarStats();
  mostrarToast("🗑️ Juego eliminado de la biblioteca");
}

// =========================================
// IA: Generar reseña con Claude API
// =========================================
async function generarResenaIA() {
  if (!juegoActivo) return;

  const aiLoading = document.getElementById("aiLoading");
  const aiError   = document.getElementById("aiError");
  const btnAI     = document.querySelector(".btn-ai");

  aiLoading.classList.remove("hidden");
  aiError.classList.add("hidden");
  btnAI.disabled = true;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `Eres un crítico experto en videojuegos. 
Escribe una reseña breve y entretenida en español (exactamente 3-4 oraciones) para el videojuego:
- Título: "${juegoActivo.title}"
- Género: "${juegoActivo.genre}"
- Plataforma: "${juegoActivo.platform}"

La reseña debe ser honesta, mencionar el género y enganchar al lector. 
Responde ÚNICAMENTE con el texto de la reseña. Sin comillas, sin títulos, sin introducción.`
        }]
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `HTTP ${response.status}`);
    }

    const data  = await response.json();
    const texto = data.content?.find(b => b.type === "text")?.text?.trim();

    if (!texto) throw new Error("Respuesta vacía de la IA");

    document.getElementById("detReview").value = texto;
    document.getElementById("charCount").textContent = texto.length + `/${MAX_DESC}`;
    mostrarToast("✨ Reseña generada por IA");

  } catch (err) {
    console.error("Error IA:", err);
    aiError.textContent = "Error al generar reseña: " + err.message;
    aiError.classList.remove("hidden");
  } finally {
    aiLoading.classList.add("hidden");
    btnAI.disabled = false;
  }
}

// =========================================
// VISTAS (Grid / Lista)
// =========================================
function cambiarVista(tipo) {
  vistaActual = tipo;
  const grid  = document.getElementById("gamesGrid");
  const btnG  = document.getElementById("btnGrid");
  const btnL  = document.getElementById("btnList");

  if (tipo === "list") {
    grid.classList.add("list-view");
    btnL.classList.add("active");
    btnG.classList.remove("active");
  } else {
    grid.classList.remove("list-view");
    btnG.classList.add("active");
    btnL.classList.remove("active");
  }
}

// =========================================
// HELPERS MODAL
// =========================================
function abrirModal(id) {
  document.getElementById(id).classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function cerrarModal(id) {
  document.getElementById(id).classList.add("hidden");
  document.body.style.overflow = "";
  juegoActivo = null;
}

// Cerrar modal al hacer clic fuera
document.addEventListener("click", e => {
  if (e.target.classList.contains("modal")) {
    e.target.classList.add("hidden");
    document.body.style.overflow = "";
    juegoActivo = null;
  }
});

// Tecla ESC cierra modales
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal:not(.hidden)").forEach(m => {
      m.classList.add("hidden");
      document.body.style.overflow = "";
      juegoActivo = null;
    });
  }
});

// =========================================
// HELPERS UI
// =========================================
function mostrarLoading(visible) {
  const el = document.getElementById("loadingSection");
  visible ? el.classList.remove("hidden") : el.classList.add("hidden");
}

function ocultarLoading() { mostrarLoading(false); }

function mostrarError(msg) {
  const sec = document.getElementById("errorSection");
  document.getElementById("errorMsg").textContent = msg;
  sec.classList.remove("hidden");
}

function ocultarError() {
  document.getElementById("errorSection").classList.add("hidden");
}

function mostrarToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function actualizarStats() {
  document.getElementById("statTotal").textContent     = juegos.length;
  document.getElementById("statResenados").textContent = juegos.filter(j => j.review).length;
  document.getElementById("statMiLista").textContent   = juegos.filter(j => j.isCustom).length;
}

function aplicarFiltrosActuales() {
  const busqueda = sanitizar(document.getElementById("globalSearch").value.toLowerCase(), 100);
  const genero   = document.getElementById("filtroGenero").value;
  const orden    = document.getElementById("filtroOrden").value;

  let res = juegos.filter(j => {
    const mb = j.title.toLowerCase().includes(busqueda) || j.genre.toLowerCase().includes(busqueda);
    const mg = !genero || j.genre === genero;
    const mp = plataformaFiltro === "todos" || j.platform.toLowerCase().includes(plataformaFiltro.toLowerCase());
    return mb && mg && mp;
  });

  if (orden === "titulo")  res.sort((a, b) => a.title.localeCompare(b.title));
  if (orden === "genero")  res.sort((a, b) => a.genre.localeCompare(b.genre));
  if (orden === "rating")  res.sort((a, b) => b.rating - a.rating);

  return res;
}

function scrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}