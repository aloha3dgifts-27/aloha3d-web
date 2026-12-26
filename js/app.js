// =============================================================
//  Aloha3D Gifts · lógica de la página
//  No hace falta tocar este archivo. Los datos salen de:
//   - config.js  → WhatsApp, redes y el ID de la planilla de Google
//   - la planilla de Google Sheets (si está configurada) con
//     productos, trabajos, galería y preguntas, y fotos en Drive
//   - datos.js   → contenido de respaldo si no hay planilla
// =============================================================
{
  const C = window.ALOHA || {};
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- WhatsApp ----------
  const linkWa = (msg) => "https://wa.me/" + String(C.whatsapp || "").replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
  const abrirWa = (msg) => {
    const w = window.open(linkWa(msg), "_blank", "noopener");
    if (!w) { // si el navegador bloquea la ventana, mostramos el link
      const a = $("#f-link");
      a.href = linkWa(msg);
      a.hidden = false;
    }
  };
  document.querySelectorAll(".js-wa").forEach((a) => {
    a.href = linkWa(a.dataset.msg || "¡Hola Aloha3D!");
    a.target = "_blank";
    a.rel = "noopener";
  });

  // ---------- Dibujos de muestra (cuando no hay foto) ----------
  const ICONOS = {
    regalo: '<rect x="12" y="28" width="40" height="28" rx="3"/><rect x="8" y="20" width="48" height="10" rx="2"/><path d="M32 20v36M32 20c-4-8-14-10-14-3 0 4 8 3 14 3 6 0 14 1 14-3 0-7-10-5-14 3"/>',
    llavero: '<circle cx="18" cy="18" r="9"/><path d="M24 24l6 6"/><rect x="28" y="28" width="26" height="22" rx="5" transform="rotate(10 41 39)"/><path d="M34 38h14M34 44h9"/>',
    chop: '<path d="M14 14h28v38a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z"/><path d="M42 22h6a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-6"/><path d="M14 14c0-5 4-7 7-5 2-4 9-4 11 0 3-2 10-1 10 5"/><path d="M22 24v24M30 24v24"/>',
    topper: '<rect x="10" y="42" width="44" height="14" rx="2"/><rect x="16" y="32" width="32" height="10" rx="2"/><path d="M22 32V18M42 32V18"/><rect x="16" y="8" width="32" height="10" rx="2"/><path d="M22 13h20"/>',
    bolita: '<circle cx="32" cy="38" r="18"/><rect x="27" y="12" width="10" height="8" rx="2"/><path d="M32 12V6"/><path d="M16 34h32M18 44h28"/>'
  };
  const icono = (n) => '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONOS[n] || ICONOS.regalo) + "</svg>";
  // Elige un dibujo según el texto (categoría o nombre)
  const iconoPara = (txt) => {
    const t = String(txt || "").toLowerCase();
    if (t.includes("llaver")) return "llavero";
    if (t.includes("chop")) return "chop";
    if (t.includes("topper") || t.includes("torta")) return "topper";
    if (t.includes("bolita") || t.includes("navid")) return "bolita";
    return "regalo";
  };

  // ---------- Fotos de Google Drive ----------
  // Acepta el link de "Compartir" de Drive, o solo el ID del archivo.
  const idDrive = (url) => {
    const s = String(url || "").trim();
    const m = s.match(/\/d\/([\w-]{20,})/) || s.match(/[?&]id=([\w-]{20,})/);
    if (m) return m[1];
    if (/^[\w-]{25,}$/.test(s)) return s;
    return null;
  };
  const srcFoto = (url, ancho) => {
    const id = idDrive(url);
    return id ? "https://drive.google.com/thumbnail?id=" + id + "&sz=w" + (ancho || 1000) : String(url || "").trim();
  };
  // Si la miniatura de Drive falla, probamos otra dirección y si no, el dibujo.
  window.alohaFotoError = (img) => {
    const id = idDrive(img.dataset.orig);
    if (id && !img.dataset.reintento) {
      img.dataset.reintento = "1";
      img.src = "https://lh3.googleusercontent.com/d/" + id + "=w1000";
      return;
    }
    img.outerHTML = icono(img.dataset.icono);
  };
  const imagen = (o, alt, ancho) => o.foto
    ? '<img src="' + esc(srcFoto(o.foto, ancho)) + '" data-orig="' + esc(o.foto) + '" data-icono="' + esc(o.icono) + '" alt="' + esc(alt) + '" loading="lazy" referrerpolicy="no-referrer" onerror="alohaFotoError(this)">'
    : icono(o.icono);

  // ---------- Leer la planilla de Google Sheets ----------
  const idPlanilla = (s) => {
    const m = String(s || "").match(/\/spreadsheets\/d\/([\w-]+)/);
    return m ? m[1] : String(s || "").trim();
  };
  const parseCSV = (txt) => {
    const filas = []; let fila = [], campo = "", comillas = false;
    for (let i = 0; i < txt.length; i++) {
      const c = txt[i];
      if (comillas) {
        if (c === '"' && txt[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') comillas = false;
        else campo += c;
      } else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && txt[i + 1] === "\n") i++;
        fila.push(campo); filas.push(fila); fila = []; campo = "";
      } else campo += c;
    }
    if (campo || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  };
  const sinTildes = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const leerHoja = async (id, hoja) => {
    const url = "https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq?tqx=out:csv&headers=1&sheet=" + encodeURIComponent(hoja);
    const r = await fetch(url);
    if (!r.ok) throw new Error("Hoja " + hoja + ": " + r.status);
    const [cab = [], ...resto] = parseCSV(await r.text());
    const claves = cab.map(sinTildes);
    return resto
      .map((f) => Object.fromEntries(claves.map((k, i) => [k, (f[i] || "").trim()])))
      .filter((o) => Object.values(o).some(Boolean))
      .filter((o) => !/^no$/i.test(o.mostrar || ""));   // columna "mostrar": poné "no" para ocultar
  };
  const aPrecio = (v) => {
    const n = String(v || "").replace(/[^\d]/g, "");
    return n ? Number(n) : null;
  };

  const cargarDatos = async () => {
    const id = idPlanilla(C.planilla);
    if (!id) return; // sin planilla: usamos datos.js
    const [prod, trab, gal, preg] = await Promise.all(
      ["Productos", "Trabajos", "Galeria", "Preguntas"].map((h) => leerHoja(id, h).catch((e) => { console.warn(e); return null; }))
    );
    if (prod) {
      window.PRODUCTOS = prod.map((o) => ({
        nombre: o.nombre, categoria: o.categoria, precio: aPrecio(o.precio),
        descripcion: o.descripcion, foto: o.foto, icono: iconoPara(o.categoria + " " + o.nombre)
      })).filter((p) => p.nombre);
      window.CATEGORIAS = ["Todos", ...new Set(window.PRODUCTOS.map((p) => p.categoria).filter(Boolean))];
    }
    if (trab) window.TRABAJOS = trab.map((o) => ({ titulo: o.titulo, detalle: o.detalle, foto: o.foto, icono: iconoPara(o.titulo + " " + o.detalle) })).filter((t) => t.titulo);
    if (gal) window.GALERIA = gal.map((o) => ({ texto: o.texto, foto: o.foto, icono: iconoPara(o.texto) })).filter((g) => g.foto || g.texto);
    if (preg) window.PREGUNTAS = preg.map((o) => ({ p: o.pregunta, r: o.respuesta })).filter((q) => q.p);
  };

  // ---------- Mostrar solo lo que tiene foto ----------
  // Lo que no tiene foto no se muestra; una sección vacía se oculta
  // junto con su enlace del menú, y aparece sola cuando se carga algo.
  const conFoto = (lista) => (lista || []).filter((o) => o.foto);
  const mostrarSeccion = (id, ver) => {
    document.getElementById(id).hidden = !ver;
    document.querySelectorAll('a[href="#' + id + '"]').forEach((a) => { if (a.closest("#menu")) a.hidden = !ver; });
  };

  // ---------- Productos ----------
  const formatoPrecio = (p) => typeof p === "number" ? "$ " + p.toLocaleString("es-AR") : null;
  let catActual = "Todos";
  const etiquetaEjemplo = () => (C.modoEjemplo ? '<span class="etq">Ejemplo</span>' : "");

  const dibujarFiltros = () => {
    const cats = [...new Set(conFoto(window.PRODUCTOS).map((p) => p.categoria).filter(Boolean))];
    $("#filtros").hidden = cats.length < 2;
    if (!cats.includes(catActual)) catActual = "Todos";
    $("#filtros").innerHTML = ["Todos", ...cats].map((c) =>
      '<button role="tab" aria-selected="' + (c === catActual) + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"
    ).join("");
  };
  // Mensaje de WhatsApp de cada producto: con precio, deja listo el pedido;
  // sin precio, pregunta el precio.
  const mensajePedido = (p, precio) => precio
    ? "¡Hola Aloha3D! Quiero pedir: " + p.nombre + " (" + precio + ").\nNombre/s: \nCantidad: \nEnvío: a coordinar"
    : "¡Hola Aloha3D! Me interesa: " + p.nombre + ". ¿Me pasás el precio?\nNombre/s: \nCantidad: \nEnvío: a coordinar";
  const dibujarProductos = () => {
    const todos = conFoto(window.PRODUCTOS);
    mostrarSeccion("productos", todos.length > 0);
    const lista = todos.filter((p) => catActual === "Todos" || p.categoria === catActual);
    $("#lista-productos").innerHTML = lista.length ? lista.map((p) => {
      const precio = formatoPrecio(p.precio);
      return '<article class="card">' +
        '<div class="card-img">' + imagen(p, p.nombre, 800) + etiquetaEjemplo() + "</div>" +
        '<div class="card-body">' +
          "<h3>" + esc(p.nombre) + "</h3>" +
          "<p>" + esc(p.descripcion) + "</p>" +
          (precio ? '<div class="precio">' + esc(precio) + "</div>" : '<div class="precio consultar">Precio a consultar</div>') +
          '<a class="btn btn-naranja" target="_blank" rel="noopener" href="' + esc(linkWa(mensajePedido(p, precio))) + '">' + (precio ? "Lo quiero" : "Consultar") + "</a>" +
        "</div></article>";
    }).join("") : '<p class="nota">Todavía no hay productos en esta categoría.</p>';
  };
  $("#filtros").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    catActual = b.dataset.cat;
    dibujarFiltros();
    dibujarProductos();
  });

  // ---------- Trabajos, galería y preguntas ----------
  const dibujarTrabajos = () => {
    const trabajos = conFoto(window.TRABAJOS);
    mostrarSeccion("trabajos", trabajos.length > 0);
    $("#lista-trabajos").innerHTML = trabajos.map((t) =>
      '<article class="card"><div class="card-img">' + imagen(t, t.titulo, 800) + etiquetaEjemplo() + "</div>" +
      '<div class="card-body"><h3>' + esc(t.titulo) + "</h3><p>" + esc(t.detalle) + "</p></div></article>"
    ).join("");
  };
  const dibujarGaleria = () => {
    const galeria = conFoto(window.GALERIA);
    mostrarSeccion("galeria", galeria.length > 0);
    $("#lista-galeria").innerHTML = galeria.map((g, i) =>
      '<button data-i="' + i + '" aria-label="Ver foto: ' + esc(g.texto) + '">' + imagen(g, g.texto, 600) + (g.texto ? "<span>" + esc(g.texto) + "</span>" : "") + "</button>"
    ).join("");
  };
  const dibujarPreguntas = () => {
    $("#lista-preguntas").innerHTML = (window.PREGUNTAS || []).map((q) =>
      "<details><summary>" + esc(q.p) + "</summary><p>" + esc(q.r) + "</p></details>"
    ).join("");
  };
  const dibujarTodo = () => { dibujarFiltros(); dibujarProductos(); dibujarTrabajos(); dibujarGaleria(); dibujarPreguntas(); };

  // ---------- Visor de fotos ----------
  const visor = $("#visor");
  let ultimoFoco = null;
  const abrirVisor = (i) => {
    const g = conFoto(window.GALERIA)[i];
    if (!g) return;
    ultimoFoco = document.activeElement;
    $("#visor-fig").innerHTML = (g.foto ? imagen(g, g.texto, 1600) : '<div class="muestra">' + icono(g.icono) + "</div>") +
      "<figcaption>" + esc(g.texto) + "</figcaption>";
    visor.hidden = false;
    $("#visor-cerrar").focus();
  };
  const cerrarVisor = () => { visor.hidden = true; ultimoFoco && ultimoFoco.focus(); };
  $("#lista-galeria").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) abrirVisor(+b.dataset.i);
  });
  $("#visor-cerrar").addEventListener("click", cerrarVisor);
  visor.addEventListener("click", (e) => { if (e.target === visor) cerrarVisor(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !visor.hidden) cerrarVisor(); });

  // ---------- Redes ----------
  const REDES = [
    { url: C.instagram, nombre: "Instagram", i: "i-ig" },
    { url: C.tiktok, nombre: "TikTok", i: "i-tt" },
    { url: C.facebook, nombre: "Facebook", i: "i-fb" },
    { url: C.whatsapp ? linkWa("¡Hola Aloha3D!") : "", nombre: "WhatsApp", i: "i-wa" }
  ].filter((r) => r.url);
  const redesHtml = REDES.map((r) =>
    '<a href="' + esc(r.url) + '" target="_blank" rel="noopener" aria-label="' + r.nombre + '"><svg aria-hidden="true"><use href="#' + r.i + '"/></svg><span>' + r.nombre + "</span></a>"
  ).join("");
  $("#redes-contacto").innerHTML = redesHtml;
  if (!REDES.some((r) => r.nombre !== "WhatsApp")) $(".tarjeta-contacto h3").textContent = "Escribinos";
  $("#redes-pie").innerHTML = redesHtml;
  $("#redes-galeria").innerHTML = REDES.filter((r) => r.nombre !== "WhatsApp").map((r) =>
    '<a class="btn btn-borde" href="' + esc(r.url) + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#' + r.i + '"/></svg>Más fotos en ' + r.nombre + "</a>"
  ).join("");

  // ---------- Datos de contacto ----------
  const num = String(C.whatsapp || "").replace(/\D/g, "");
  $("#dato-wa").textContent = num ? "WhatsApp: +" + num : "";
  [["dato-ciudad", C.ciudad], ["dato-horario", C.horario]].forEach(([id, v]) => {
    const dd = document.getElementById(id);
    dd.textContent = v || "";
    dd.hidden = dd.previousElementSibling.hidden = !v;   // sin dato, no se muestra
  });
  $("#anio").textContent = new Date().getFullYear();
  if (C.modoEjemplo) {
    $("#aviso-ejemplo").hidden = false;
    $("#nota-productos").textContent = "Productos de muestra para ver el diseño. Los precios se muestran solo cuando están cargados.";
  }

  // ---------- Formulario de diseño personalizado ----------
  $("#f-tipo").innerHTML = (window.TIPOS_PEDIDO || ["Un regalo personalizado"]).map((t) => "<option>" + esc(t) + "</option>").join("");
  $("#form-perso").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const nombre = f.nombre.value.trim(), idea = f.idea.value.trim();
    $("#f-error").hidden = !!(nombre && idea);
    if (!nombre || !idea) return;
    const msg = "¡Hola Aloha3D! Soy " + nombre + ".\n" +
      "Quiero: " + f.tipo.value + "\n" +
      (f.cantidad.value.trim() ? "Cantidad: " + f.cantidad.value.trim() + "\n" : "") +
      "Idea: " + idea;
    abrirWa(msg);
    f.reset();
  });

  // ---------- Menú en celular ----------
  const btn = $("#menu-btn"), menu = $("#menu");
  btn.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    btn.setAttribute("aria-expanded", abierto);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { menu.classList.remove("abierto"); btn.setAttribute("aria-expanded", "false"); }
  });

  // ---------- Resaltar la sección visible en el menú ----------
  const enlaces = [...menu.querySelectorAll("a")];
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => {
      if (en.isIntersecting) enlaces.forEach((a) => a.classList.toggle("activo", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => observador.observe(s));

  // ---------- Arranque ----------
  if (idPlanilla(C.planilla)) {
    $("#lista-productos").innerHTML = '<p class="nota">Cargando productos…</p>';
    cargarDatos()
      .catch((e) => console.warn("No se pudo leer la planilla, uso datos.js", e))
      .finally(dibujarTodo);
  } else {
    dibujarTodo();                                 // sin planilla: datos.js
  }
}
