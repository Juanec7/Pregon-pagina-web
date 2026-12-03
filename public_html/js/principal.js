
/* ---------- 1. MENÚ RESPONSIVO ---------- */
// Referencias al botón hamburguesa (checkbox) y al menú
const menuCheck = document.getElementById("menu-check");
const menu = document.querySelector(".menu");
const ANCHO_ESCRITORIO = 1100; // mismo valor que la media query del CSS

// Abre o cierra el menú según el estado actual
function alternarMenu(abrir) {
  menuCheck.checked = abrir;
}

// Al pasar a pantalla grande se cierra el menú móvil (ventana responsiva)
function ajustarMenuAlTamano() {
  if (window.innerWidth > ANCHO_ESCRITORIO && menuCheck.checked) {
    alternarMenu(false);
  }
}

// En celular, al tocar una opción del menú este se cierra solo
function cerrarMenuAlElegir() {
  const opciones = menu.querySelectorAll("a");
  for (const opcion of opciones) {
    opcion.addEventListener("click", function () {
      if (window.innerWidth <= ANCHO_ESCRITORIO) {
        alternarMenu(false);
      }
    });
  }
}


/* ---------- 2. VENTANA FLOTANTE (modal) ---------- */
// Se crea con el DOM: un botón flotante fijo y una ventana que aparece encima
function crearVentanaFlotante() {
  // Botón flotante (no es un enlace: es un <button> con función)
  const botonFlotante = document.createElement("button");
  botonFlotante.type = "button";
  botonFlotante.className = "boton-flotante";
  botonFlotante.textContent = "¿Ayuda?";
  botonFlotante.setAttribute("aria-label", "Abrir ventana de ayuda");

  // Fondo oscuro + ventana
  const fondo = document.createElement("div");
  fondo.className = "ventana-fondo";
  fondo.innerHTML =
    '<div class="ventana" role="dialog" aria-modal="true" aria-labelledby="ventana-titulo">' +
    '  <button type="button" class="ventana-cerrar" aria-label="Cerrar">&times;</button>' +
    '  <h3 id="ventana-titulo">Atención rápida</h3>' +
    "  <p>Lunes a viernes de 9:00 a 18:00.<br>Correo: hola@pregon.pe<br>Teléfono: (054) 123 456</p>" +
    '  <p class="ventana-hora"></p>' +
    "</div>";

  document.body.appendChild(botonFlotante);
  document.body.appendChild(fondo);

  // Funciones para abrir y cerrar la ventana
  function abrirVentana() {
    const hora = new Date().getHours();
    const abierto = hora >= 9 && hora < 18;
    fondo.querySelector(".ventana-hora").textContent = abierto
      ? "Ahora estamos atendiendo."
      : "Ahora estamos fuera de horario; te respondemos mañana.";
    fondo.classList.add("visible");
  }

  function cerrarVentana() {
    fondo.classList.remove("visible");
  }

  botonFlotante.addEventListener("click", abrirVentana);
  fondo.querySelector(".ventana-cerrar").addEventListener("click", cerrarVentana);
  // Clic fuera de la ventana o tecla Escape también la cierran
  fondo.addEventListener("click", function (evento) {
    if (evento.target === fondo) cerrarVentana();
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") cerrarVentana();
  });
}


/* ---------- 3. INICIO ---------- */
window.addEventListener("resize", ajustarMenuAlTamano);
cerrarMenuAlElegir();
crearVentanaFlotante();
