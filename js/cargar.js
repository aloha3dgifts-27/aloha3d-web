// =============================================================
//  Aloha3D Gifts · página privada para cargar productos, trabajos y fotos
//  Manda la foto y los datos a google/codigo.gs (Apps Script).
//  El enlace y la clave quedan guardados solo en este dispositivo.
// =============================================================
{
  const $ = (s) => document.querySelector(s);
  const GUARDADO = "aloha-carga";
  let conexion = null, foto = null, envio = null;
  try { conexion = JSON.parse(localStorage.getItem(GUARDADO)); } catch (e) { /* sin conexión guardada */ }

  const ver = (id) => {
    ["conectar", "cargar", "listo"].forEach((s) => { document.getElementById(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  };
  const error = (form, txt) => {
    const p = form.querySelector(".mensaje-error");
    p.textContent = txt || "";
    p.hidden = !txt;
  };
  const ocupado = (form, txt) => {
    const b = form.querySelector(".btn");
    b.dataset.texto = b.dataset.texto || b.textContent;
    b.disabled = !!txt;
    b.textContent = txt || b.dataset.texto;
  };

  // text/plain evita la consulta previa del navegador, que Apps Script no responde
  const llamar = async (con, datos) => {
    let r;
    try {
      r = await fetch(con.url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...datos, clave: con.clave })
      });
    } catch (e) {
      throw new Error("No hubo respuesta de Google. Revisá internet y probá de nuevo.");
    }
    let j;
    try { j = await r.json(); } catch (e) {
      throw new Error('Google respondió algo inesperado. Revisá que en la implementación diga "Cualquier usuario".');
    }
    if (!j.ok && !j.version && datos.tipo && datos.tipo !== "producto") {
      throw new Error("Para cargar esto falta actualizar el código en Google.");
    }
    if (!j.ok) throw Object.assign(new Error(j.error || "No se pudo guardar."), { codigo: j.codigo });
    return j;
  };

  // ---------- Conectar ----------
  const clave = new URLSearchParams(location.hash.slice(1)).get("clave");
  if (clave) {
    $("#c-clave").value = clave;
    history.replaceState(null, "", location.pathname); // que la clave no quede a la vista
  }
  $("#form-conectar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, con = { url: $("#c-url").value.trim(), clave: $("#c-clave").value.trim() };
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(con.url)) {
      return error(f, "El enlace tiene que empezar con https://script.google.com/macros/s/ y terminar en /exec");
    }
    if (!con.clave) return error(f, "Falta la clave.");
    error(f); ocupado(f, "Conectando…");
    try {
      await llamar(con, { accion: "probar" });
      conexion = con;
      try { localStorage.setItem(GUARDADO, JSON.stringify(con)); } catch (x) { /* modo privado: dura hasta cerrar */ }
      ver("cargar");
    } catch (x) { error(f, x.message); }
    ocupado(f);
  });
  $("#desconectar").addEventListener("click", () => {
    localStorage.removeItem(GUARDADO);
    conexion = null;
    ver("conectar");
  });

  // ---------- Foto: se achica en el celular antes de subirla ----------
  const leerFoto = async (archivo) => {
    const url = URL.createObjectURL(archivo);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const esc = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * esc);
      c.height = Math.round(img.naturalHeight * esc);
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; // fondo para fotos con transparencia
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.86);
    } finally { URL.revokeObjectURL(url); }
  };
  const mostrarFoto = () => {
    $("#foto-vista").hidden = !foto;
    $("#foto-texto").hidden = !!foto;
    if (foto) $("#foto-vista").src = foto;
  };
  $("#p-foto").addEventListener("change", async (e) => {
    const archivo = e.target.files[0], f = $("#form-cargar");
    if (!archivo) return;
    error(f);
    try { foto = await leerFoto(archivo); } catch (x) {
      foto = null;
      error(f, "No se pudo abrir esa foto. Probá con otra o con una captura de pantalla.");
    }
    mostrarFoto();
  });

  // ---------- Publicar ----------
  // Acepta 1500, 1.500, $ 1.500 y 1500,00. Devuelve null si está vacío.
  const leerPrecio = (v) => {
    const s = v.replace(/[\s$]/g, "").replace(/,0{1,2}$/, "");
    if (!s) return null;
    return /^(\d+|\d{1,3}(\.\d{3})+)$/.test(s) ? Number(s.replace(/\./g, "")) : NaN;
  };
  // Qué pide cada tipo y en qué sección de la web aparece
  const TIPOS = {
    producto: { ayuda: "Aparece en Productos, con su precio y el botón de WhatsApp.", nombre: "Nombre", ejemplo: "Ej. Llavero con nombre", detalle: "Descripción", seccion: "productos" },
    trabajo: { ayuda: "Aparece en Trabajos realizados, sin precio.", nombre: "Título", ejemplo: "Ej. Souvenirs para un cumple de 15", detalle: "Detalle", seccion: "trabajos" },
    galeria: { ayuda: "Aparece en la Galería: solo la foto y, si querés, un texto corto.", nombre: "Texto (opcional)", ejemplo: "Ej. Pedido listo para entregar", seccion: "galeria" }
  };
  const tipoElegido = () => $("#form-cargar").elements.tipo.value;
  const mostrarTipo = () => {
    const t = TIPOS[tipoElegido()];
    $("#ayuda").textContent = t.ayuda;
    $("#l-nombre").textContent = t.nombre;
    $("#p-nombre").placeholder = t.ejemplo;
    $("#solo-producto").hidden = t !== TIPOS.producto;
    $("#con-detalle").hidden = !t.detalle;
    $("#l-detalle").textContent = t.detalle || "";
  };
  $("#form-cargar").elements.tipo.forEach((r) => r.addEventListener("change", () => { error($("#form-cargar")); mostrarTipo(); }));
  mostrarTipo();

  // Cualquier cambio en el formulario es un envío nuevo; un reintento igual, no
  $("#form-cargar").addEventListener("input", () => { envio = null; });
  $("#form-cargar").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const tipo = tipoElegido(), nombre = $("#p-nombre").value.trim(), detalle = $("#p-descripcion").value.trim();
    const categoria = $("#p-categoria").value, precio = leerPrecio($("#p-precio").value);
    if (!foto) return error(f, "Falta la foto.");
    if (!nombre && tipo !== "galeria") return error(f, tipo === "trabajo" ? "Falta el título." : "Falta el nombre.");
    if (tipo === "producto" && !categoria) return error(f, "Elegí la categoría.");
    if (tipo === "producto" && precio !== null && !(precio > 0)) return error(f, "Escribí el precio solo con números, por ejemplo 1500.");
    const datos = {
      producto: { nombre, categoria, precio, descripcion: detalle },
      trabajo: { titulo: nombre, detalle },
      galeria: { texto: nombre }
    }[tipo];
    envio = envio || Date.now() + "-" + Math.random().toString(36).slice(2);
    error(f); ocupado(f, "Publicando…");
    try {
      await llamar(conexion, { accion: "publicar", tipo, id: envio, ...datos, foto: foto.split(",")[1] });
      $("#listo-foto").src = foto;
      $("#listo-texto").textContent = tipo === "producto"
        ? nombre + " · " + (precio ? "$ " + precio.toLocaleString("es-AR") : "Precio a consultar")
        : nombre;
      $("#ver-web").href = "index.html#" + TIPOS[tipo].seccion;
      f.reset(); f.elements.tipo.value = tipo; // queda el mismo tipo para cargar varios seguidos
      foto = envio = null; mostrarFoto();
      ver("listo");
      $("#listo h1").focus();
    } catch (x) {
      if (x.codigo === "clave") { ver("conectar"); error($("#form-conectar"), x.message); }
      else error(f, x.message + " Tus datos siguen acá.");
    }
    ocupado(f);
  });
  $("#otro").addEventListener("click", () => ver("cargar"));

  ver(conexion && conexion.url && !clave ? "cargar" : "conectar");
}
