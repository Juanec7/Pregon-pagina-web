
// Agrega una fila a una tabla usando el DOM (sin innerHTML)
function agregarFila(idTabla, propiedad, valor) {
  const fila = document.createElement("tr");
  const celdaNombre = document.createElement("td");
  const celdaValor = document.createElement("td");
  celdaNombre.textContent = propiedad;
  celdaValor.textContent = valor;
  fila.appendChild(celdaNombre);
  fila.appendChild(celdaValor);
  document.getElementById(idTabla).appendChild(fila);
}

// Propiedades de navegación: location, history, navigator, screen
function mostrarPropiedades() {
  agregarFila("tabla-location", "location.href", window.location.href);
  agregarFila("tabla-location", "location.protocol", window.location.protocol);
  agregarFila("tabla-location", "location.hostname", window.location.hostname || "(archivo local)");
  agregarFila("tabla-location", "location.pathname", window.location.pathname);

  agregarFila("tabla-navegador", "history.length", window.history.length);
  agregarFila("tabla-navegador", "navigator.language", navigator.language);
  agregarFila("tabla-navegador", "navigator.onLine", navigator.onLine ? "Con conexión" : "Sin conexión");
  agregarFila("tabla-navegador", "navigator.cookieEnabled", navigator.cookieEnabled);
  agregarFila("tabla-navegador", "navigator.userAgent", navigator.userAgent);

  agregarFila("tabla-pantalla", "screen.width × screen.height", screen.width + " × " + screen.height);
  agregarFila("tabla-pantalla", "document.title", document.title);
  agregarFila("tabla-pantalla", "document.referrer", document.referrer || "(entraste directo)");
}

// Tamaño de la ventana en vivo (cambia al redimensionar)
function actualizarVentana() {
  const ancho = window.innerWidth;
  let tipo;
  if (ancho <= 600) tipo = "celular";
  else if (ancho <= 1100) tipo = "tablet / laptop chica";
  else tipo = "escritorio";
  document.getElementById("tamano-ventana").textContent =
    ancho + " × " + window.innerHeight + " px (" + tipo + ")";
}

// Botones de navegación con funciones (no son enlaces <a>)
document.getElementById("btn-atras").addEventListener("click", function () {
  window.history.back();
});
document.getElementById("btn-adelante").addEventListener("click", function () {
  window.history.forward();
});
document.getElementById("btn-recargar").addEventListener("click", function () {
  window.location.reload();
});
document.getElementById("btn-inicio").addEventListener("click", function () {
  window.location.href = "index.html";
});
document.getElementById("btn-arriba").addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Ejemplo de DOM: resaltar todas las tablas con classList
document.getElementById("btn-resaltar").addEventListener("click", function () {
  const tablas = document.querySelectorAll(".tabla");
  tablas.forEach(function (tabla) {
    tabla.classList.toggle("tabla-resaltada");
  });
});

mostrarPropiedades();
actualizarVentana();
window.addEventListener("resize", actualizarVentana);
