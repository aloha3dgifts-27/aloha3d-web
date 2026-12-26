// =============================================================
//  Aloha3D Gifts · guarda en Google lo que se carga en cargar.html
//  Se pega en la planilla "Catálogo Aloha3D": Extensiones → Apps Script.
//  Sube la foto a la carpeta "Fotos web" y agrega la fila en "Productos".
//
//  La CLAVE real va solo en Google. No la escribas en GitHub: es público.
// =============================================================
const CLAVE = "PONER-CLAVE";
const PLANILLA = "1MJE5GO-P_PLaYAKu2jvou5JTe6MQCt9c3GkJK_c8NLE";
const CARPETA = "1lXAvuLI7aVTH4xRTuXdxG6-GuT6S78xe";

function doGet() {
  return responder({ ok: true, mensaje: "Aloha3D: la conexión funciona." });
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (CLAVE.length < 20 || d.clave !== CLAVE) return responder({ ok: false, codigo: "clave", error: "La clave no es correcta." });
    if (d.accion === "probar") {
      hojaProductos();
      DriveApp.getFolderById(CARPETA).getName();
      return responder({ ok: true });
    }
    return responder(publicar(d));
  } catch (err) {
    console.error(err);
    return responder({ ok: false, error: "Google no pudo guardar: " + err.message });
  }
}

function publicar(d) {
  const nombre = texto(d.nombre, 80), categoria = texto(d.categoria, 40);
  const precio = d.precio === null ? "" : Number(d.precio);
  const foto = String(d.foto || "");
  if (!nombre || !categoria) return { ok: false, error: "Falta el nombre o la categoría." };
  if (precio !== "" && !(Number.isInteger(precio) && precio > 0)) return { ok: false, error: "El precio no es válido." };
  // Los JPG en base64 empiezan siempre con /9j/
  if (foto.indexOf("/9j/") !== 0 || foto.length > 8e6) return { ok: false, error: "La foto no es válida." };

  const candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    // Si se cortó internet y se reintenta, no se carga dos veces
    const cache = CacheService.getScriptCache(), id = "envio-" + texto(d.id, 60);
    if (cache.get(id)) return { ok: true, repetido: true };

    const hoja = hojaProductos();
    const columnas = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0]
      .map((c) => String(c).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim());
    ["nombre", "categoria", "precio", "descripcion", "foto"].forEach((c) => {
      if (columnas.indexOf(c) < 0) throw new Error("falta la columna " + c + " en la planilla");
    });

    const archivo = DriveApp.getFolderById(CARPETA)
      .createFile(Utilities.newBlob(Utilities.base64Decode(foto), "image/jpeg", nombre.replace(/[\\/:*?"<>|]/g, "-") + ".jpg"));
    try {
      const datos = {
        nombre: nombre, categoria: categoria, precio: precio, descripcion: texto(d.descripcion, 300),
        foto: "https://drive.google.com/file/d/" + archivo.getId() + "/view", mostrar: "si"
      };
      const fila = hoja.getRange(hoja.getLastRow() + 1, 1, 1, columnas.length);
      // Precio como número sin decimales; el resto, texto tal cual
      fila.setNumberFormats([columnas.map((c) => (c === "precio" ? "0" : "@"))]);
      fila.setValues([columnas.map((c) => (c in datos ? datos[c] : ""))]);
      SpreadsheetApp.flush();
    } catch (err) {
      archivo.setTrashed(true); // no dejar fotos sueltas si falló la planilla
      throw err;
    }
    cache.put(id, "1", 21600);
    return { ok: true };
  } finally {
    candado.releaseLock();
  }
}

function hojaProductos() {
  const hoja = SpreadsheetApp.openById(PLANILLA).getSheetByName("Productos");
  if (!hoja) throw new Error('no encuentro la pestaña "Productos"');
  return hoja;
}

function texto(v, max) {
  return String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function responder(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
