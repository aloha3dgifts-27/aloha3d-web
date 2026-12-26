// =============================================================
//  CATÁLOGO, TRABAJOS, GALERÍA Y PREGUNTAS FRECUENTES
//  Los textos y productos de acá son CONTENIDO DE EJEMPLO para ver
//  el diseño. Reemplazalos por tus productos reales.
//
//  precio: un número (ej. 8500) o null para mostrar "Precio a consultar".
//  foto:   ruta a una imagen dentro de /img (ej. "img/productos/llavero.jpg")
//          o "" para mostrar un dibujo de muestra.
//  icono:  dibujo de muestra cuando no hay foto:
//          llavero, chop, topper, bolita, regalo
// =============================================================

window.CATEGORIAS = ["Todos", "Llaveros", "Chops", "Cake toppers", "Navidad"];

// Opciones del formulario "Contanos tu idea"
window.TIPOS_PEDIDO = ["Llaveros personalizados", "Chops", "Cake topper", "Bolitas chatas de Navidad", "Otro regalo"];

window.PRODUCTOS = [
  { nombre: "Llavero con nombre", categoria: "Llaveros", precio: null, foto: "", icono: "llavero",
    descripcion: "Con el nombre o la palabra que quieras, en el color que elijas." },
  { nombre: "Llaveros para souvenirs", categoria: "Llaveros", precio: null, foto: "", icono: "llavero",
    descripcion: "Para cumpleaños, egresados y eventos, con el nombre de cada invitado." },
  { nombre: "Chop personalizado", categoria: "Chops", precio: null, foto: "", icono: "chop",
    descripcion: "Con nombre, frase o diseño a elección. Ideal para regalar." },
  { nombre: "Chops para eventos", categoria: "Chops", precio: null, foto: "", icono: "chop",
    descripcion: "Pedidos por cantidad para cumpleaños, despedidas y festejos." },
  { nombre: "Cake topper con nombre", categoria: "Cake toppers", precio: null, foto: "", icono: "topper",
    descripcion: "Para la torta de cumpleaños, con el nombre y la edad." },
  { nombre: "Cake topper temático", categoria: "Cake toppers", precio: null, foto: "", icono: "topper",
    descripcion: "Con la temática del festejo: bautismos, casamientos, aniversarios." },
  { nombre: "Bolita chata de Navidad con nombre", categoria: "Navidad", precio: null, foto: "", icono: "bolita",
    descripcion: "Para el arbolito, con el nombre de cada integrante de la familia." },
  { nombre: "Set de bolitas navideñas", categoria: "Navidad", precio: null, foto: "", icono: "bolita",
    descripcion: "Varias bolitas personalizadas, listas para regalar." }
];

window.TRABAJOS = [
  { titulo: "Souvenirs para cumpleaños", detalle: "Llaveros con nombre para cada invitado.", icono: "llavero" },
  { titulo: "Topper para un cumple de 15", detalle: "Cake topper con nombre y edad.", icono: "topper" },
  { titulo: "Chops para una despedida", detalle: "Chops con el nombre de cada amigo.", icono: "chop" },
  { titulo: "Bolitas para toda la familia", detalle: "Bolitas chatas con el nombre de cada uno.", icono: "bolita" }
];

// Fotos de la galería: { foto: "img/galeria/1.jpg", texto: "..." }
// Sin foto se muestra un dibujo de muestra.
window.GALERIA = [
  { foto: "", texto: "Llaveros recién impresos", icono: "llavero" },
  { foto: "", texto: "Chops personalizados", icono: "chop" },
  { foto: "", texto: "Cake topper terminado", icono: "topper" },
  { foto: "", texto: "Bolitas para el arbolito", icono: "bolita" },
  { foto: "", texto: "Pedido listo para entregar", icono: "regalo" },
  { foto: "", texto: "Souvenirs para un evento", icono: "llavero" }
];

window.PREGUNTAS = [
  { p: "¿Cómo hago un pedido?",
    r: "Escribinos por WhatsApp con lo que necesitás. Te pasamos un presupuesto y, si te gusta, confirmás el pedido con una seña." },
  { p: "¿Puedo personalizarlo?",
    r: "Sí. Elegís el nombre, la frase, los colores o la temática, y podés mandarnos una foto de referencia por WhatsApp." },
  { p: "¿Cuánto tarda un pedido?",
    r: "Depende del producto y la cantidad. Te confirmamos el tiempo exacto cuando te enviamos el presupuesto." },
  { p: "¿Hacen pedidos por cantidad para eventos?",
    r: "Sí, hacemos souvenirs para cumpleaños, casamientos y otros festejos. Consultanos con la cantidad y la fecha." },
  { p: "¿Cómo se paga?",
    r: "No cobramos online. Coordinamos la seña y el pago por WhatsApp." },
  { p: "¿Hacen envíos?",
    r: "Consultanos por WhatsApp y te contamos las opciones de entrega para tu zona." }
];
