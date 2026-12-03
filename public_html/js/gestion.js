/* =====================================================================
   CUARTA ENTREGA · gestion.js
   q. Clases, objetos, arreglos 1D y 2D con cálculos dentro de métodos.
   r. Operaciones: insertar, buscar, editar, eliminar, mostrar y ordenar.
   Los datos se guardan en localStorage (solo en este navegador).
   ===================================================================== */

const CLAVE_CLIENTES = "pregon_clientes";
const CLAVE_COTIZACIONES = "pregon_cotizaciones";
const SERVICIOS = ["Publicidad", "Marketing", "Diseño gráfico", "Estudios de mercado", "Merchandising"];
const PLANES = ["Puntual", "Campaña", "Mensual"];


/* ---------- CLASE Cliente ---------- */
class Cliente {
  constructor(id, razon, ruc, rubro, correo, trabajadores) {
    this.id = id;
    this.razon = razon;
    this.ruc = ruc;
    this.rubro = rubro;
    this.correo = correo;
    this.trabajadores = trabajadores;
  }
  // Método de cálculo: categoría según el tamaño de la empresa
  categoria() {
    if (this.trabajadores >= 50) return "Mediana";
    if (this.trabajadores >= 10) return "Pequeña";
    return "Micro";
  }
}


/* ---------- CLASE Cotizacion ---------- */
class Cotizacion {
  constructor(id, idCliente, servicio, plan, meses, urgente, total) {
    this.id = id;
    this.idCliente = idCliente;
    this.servicio = servicio; // índice en SERVICIOS
    this.plan = plan;         // índice en PLANES
    this.meses = meses;
    this.urgente = urgente;
    this.total = total;       // total con IGV
  }
  cuotaMensual() {
    return this.total / this.meses;
  }
}


/* ---------- CLASE GestorDatos: el CRUD genérico sobre un arreglo ---------- */
class GestorDatos {
  constructor(clave, fabrica) {
    this.clave = clave;
    this.fabrica = fabrica;   // función que convierte un objeto simple en clase
    this.lista = this.cargar();
  }
  cargar() {
    try {
      const texto = localStorage.getItem(this.clave);
      return texto ? JSON.parse(texto).map(this.fabrica) : [];
    } catch (error) {
      return [];
    }
  }
  guardar() {
    try {
      localStorage.setItem(this.clave, JSON.stringify(this.lista));
    } catch (error) {
      alert("No se pudo guardar en este navegador.");
    }
  }
  siguienteId() {
    let mayor = 0;
    this.lista.forEach(function (e) { if (e.id > mayor) mayor = e.id; });
    return mayor + 1;
  }
  insertar(elemento) {                       // INSERTAR
    this.lista.push(elemento);
    this.guardar();
  }
  buscarPorId(id) {                          // BUSCAR por id
    return this.lista.find(function (e) { return e.id === id; });
  }
  editar(id, cambios) {                      // EDITAR
    const e = this.buscarPorId(id);
    if (!e) return false;
    Object.assign(e, cambios);
    this.guardar();
    return true;
  }
  eliminar(id) {                             // ELIMINAR
    const antes = this.lista.length;
    this.lista = this.lista.filter(function (e) { return e.id !== id; });
    this.guardar();
    return this.lista.length < antes;
  }
  filtrar(texto, campos) {                   // BUSCAR por texto
    const t = texto.trim().toLowerCase();
    if (t === "") return this.lista.slice();
    return this.lista.filter(function (e) {
      return campos.some(function (c) { return String(e[c]).toLowerCase().includes(t); });
    });
  }
  ordenar(lista, campo, ascendente) {        // ORDENAR
    const factor = ascendente ? 1 : -1;
    return lista.slice().sort(function (a, b) {
      if (typeof a[campo] === "number") return (a[campo] - b[campo]) * factor;
      return String(a[campo]).localeCompare(String(b[campo]), "es") * factor;
    });
  }
}


/* ---------- CLASE Estadistica: arreglo 1D y matriz 2D con cálculos ---------- */
class Estadistica {
  constructor(cotizaciones) {
    this.cotizaciones = cotizaciones;
  }
  // Matriz 2D: filas = servicios, columnas = planes, valor = suma de totales
  matriz() {
    const m = [];
    for (let f = 0; f < SERVICIOS.length; f++) {
      m.push(new Array(PLANES.length).fill(0));
    }
    this.cotizaciones.forEach(function (c) { m[c.servicio][c.plan] += c.total; });
    return m;
  }
  // Arreglo 1D: suma por fila de la matriz
  totalesPorServicio() {
    return this.matriz().map(function (fila) {
      return fila.reduce(function (a, b) { return a + b; }, 0);
    });
  }
  totalGeneral() {
    return this.totalesPorServicio().reduce(function (a, b) { return a + b; }, 0);
  }
  promedio() {
    return this.cotizaciones.length === 0 ? 0 : this.totalGeneral() / this.cotizaciones.length;
  }
}


/* ---------- DATOS Y ESTADO ---------- */
const clientes = new GestorDatos(CLAVE_CLIENTES, function (o) {
  return new Cliente(o.id, o.razon, o.ruc, o.rubro, o.correo, o.trabajadores);
});
const cotizaciones = new GestorDatos(CLAVE_COTIZACIONES, function (o) {
  return new Cotizacion(o.id, o.idCliente, o.servicio, o.plan, o.meses, o.urgente, o.total);
});

// Datos de ejemplo la primera vez que se abre el panel
if (clientes.lista.length === 0) {
  clientes.insertar(new Cliente(1, "Panadería El Molino", "20601234561", "Alimentos", "contacto@elmolino.pe", 18));
  clientes.insertar(new Cliente(2, "Clínica Santa Rosa", "20605678902", "Salud", "marketing@santarosa.pe", 64));
  clientes.insertar(new Cliente(3, "Textiles Misti", "20609012343", "Confecciones", "ventas@misti.pe", 7));
}

let ordenClientes = { campo: "razon", ascendente: true };
let ordenCotizaciones = { campo: "total", ascendente: false };
let idEnEdicion = null;

const $ = function (id) { return document.getElementById(id); };
const dinero = function (n) { return "S/ " + n.toFixed(2); };
// Evita que un texto escrito por el usuario se interprete como HTML
function limpiar(texto) {
  return String(texto).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}


/* ---------- MOSTRAR ---------- */
function mostrarClientes() {
  const lista = clientes.ordenar(
    clientes.filtrar($("buscar-cliente").value, ["razon", "ruc", "rubro", "correo"]),
    ordenClientes.campo, ordenClientes.ascendente);
  let html = "";
  lista.forEach(function (c) {
    html += "<tr><td>" + limpiar(c.razon) + "</td><td>" + limpiar(c.ruc) + "</td><td>" + limpiar(c.rubro) +
      "</td><td>" + c.trabajadores + " (" + c.categoria() + ")</td><td>" + limpiar(c.correo) + "</td>" +
      "<td class='acciones'><button type='button' class='boton boton-chico' data-editar='" + c.id + "'>Editar</button> " +
      "<button type='button' class='boton boton-chico boton-oscuro' data-borrar='" + c.id + "'>Eliminar</button></td></tr>";
  });
  $("cuerpo-clientes").innerHTML = html || "<tr><td colspan='6'>No hay clientes que coincidan.</td></tr>";
  $("total-clientes").textContent = lista.length + " de " + clientes.lista.length + " clientes";
  llenarListaClientes();
}

function nombreCliente(id) {
  if (id === 0) return "Visitante del cotizador";
  const c = clientes.buscarPorId(id);
  return c ? c.razon : "(cliente eliminado)";
}

function mostrarCotizaciones() {
  // Se copian los datos a objetos simples para poder ordenar por el nombre del cliente
  const planas = cotizaciones.lista.map(function (q) {
    return Object.assign({}, q, { cliente: nombreCliente(q.idCliente) });
  });
  const lista = cotizaciones.ordenar(planas, ordenCotizaciones.campo, ordenCotizaciones.ascendente);
  let html = "";
  lista.forEach(function (q) {
    html += "<tr><td>" + limpiar(q.cliente) + "</td><td>" + SERVICIOS[q.servicio] + " · " + PLANES[q.plan] +
      "</td><td>" + q.meses + (q.urgente ? " (urgente)" : "") + "</td><td>" + dinero(q.total) +
      "</td><td>" + dinero(q.total / q.meses) + "</td>" +
      "<td class='acciones'><button type='button' class='boton boton-chico boton-oscuro' data-borrar-cot='" + q.id + "'>Eliminar</button></td></tr>";
  });
  $("cuerpo-cotizaciones").innerHTML = html || "<tr><td colspan='6'>Aún no hay cotizaciones guardadas. Crea una en el cotizador o aquí abajo.</td></tr>";
}

function mostrarEstadisticas() {
  const est = new Estadistica(cotizaciones.lista);
  const matriz = est.matriz();
  const porServicio = est.totalesPorServicio();
  let html = "";
  for (let f = 0; f < matriz.length; f++) {
    html += "<tr><th scope='row'>" + SERVICIOS[f] + "</th>";
    for (let c = 0; c < matriz[f].length; c++) {
      html += "<td>" + dinero(matriz[f][c]) + "</td>";
    }
    html += "<td><strong>" + dinero(porServicio[f]) + "</strong></td></tr>";
  }
  $("cuerpo-matriz").innerHTML = html;
  $("resumen-total").textContent = dinero(est.totalGeneral());
  $("resumen-promedio").textContent = dinero(est.promedio());
  $("resumen-cantidad").textContent = cotizaciones.lista.length;
}

function llenarListaClientes() {
  const sel = $("cot-cliente");
  const actual = sel.value;
  sel.innerHTML = "";
  clientes.lista.forEach(function (c) {
    sel.innerHTML += "<option value='" + c.id + "'>" + limpiar(c.razon) + "</option>";
  });
  if (actual) sel.value = actual;
}

function refrescar() {
  mostrarClientes();
  mostrarCotizaciones();
  mostrarEstadisticas();
}


/* ---------- INSERTAR y EDITAR clientes ---------- */
$("form-cliente").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const datos = {
    razon: $("c-razon").value.trim(),
    ruc: $("c-ruc").value.trim(),
    rubro: $("c-rubro").value.trim(),
    correo: $("c-correo").value.trim(),
    trabajadores: parseInt($("c-trabajadores").value)
  };
  // Validaciones con operadores lógicos
  if (datos.razon === "" || datos.rubro === "") {
    alert("Escribe la razón social y el rubro.");
    return;
  }
  if (!/^[0-9]{11}$/.test(datos.ruc)) {
    alert("El RUC debe tener 11 dígitos.");
    return;
  }
  if (isNaN(datos.trabajadores) || datos.trabajadores < 1) {
    alert("El número de trabajadores debe ser 1 o más.");
    return;
  }
  const repetido = clientes.lista.some(function (c) { return c.ruc === datos.ruc && c.id !== idEnEdicion; });
  if (repetido) {
    alert("Ya existe un cliente con ese RUC.");
    return;
  }
  if (idEnEdicion === null) {
    clientes.insertar(new Cliente(clientes.siguienteId(), datos.razon, datos.ruc, datos.rubro, datos.correo, datos.trabajadores));
  } else {
    clientes.editar(idEnEdicion, datos);
  }
  cancelarEdicion();
  refrescar();
});

function cancelarEdicion() {
  idEnEdicion = null;
  $("form-cliente").reset();
  $("titulo-form-cliente").textContent = "Nuevo cliente";
  $("boton-guardar-cliente").textContent = "Agregar cliente";
  $("boton-cancelar").hidden = true;
}
$("boton-cancelar").addEventListener("click", cancelarEdicion);

// Un solo oyente para los botones Editar y Eliminar de las tablas
$("cuerpo-clientes").addEventListener("click", function (evento) {
  const bEditar = evento.target.closest("[data-editar]");
  const bBorrar = evento.target.closest("[data-borrar]");
  if (bEditar) {
    const c = clientes.buscarPorId(parseInt(bEditar.dataset.editar));
    idEnEdicion = c.id;
    $("c-razon").value = c.razon;
    $("c-ruc").value = c.ruc;
    $("c-rubro").value = c.rubro;
    $("c-correo").value = c.correo;
    $("c-trabajadores").value = c.trabajadores;
    $("titulo-form-cliente").textContent = "Editar cliente";
    $("boton-guardar-cliente").textContent = "Guardar cambios";
    $("boton-cancelar").hidden = false;
    $("form-cliente").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  if (bBorrar) {
    const id = parseInt(bBorrar.dataset.borrar);
    if (confirm("¿Eliminar a " + nombreCliente(id) + " y sus cotizaciones?")) {
      clientes.eliminar(id);
      cotizaciones.lista = cotizaciones.lista.filter(function (q) { return q.idCliente !== id; });
      cotizaciones.guardar();
      if (idEnEdicion === id) cancelarEdicion();
      refrescar();
    }
  }
});


/* ---------- Cotizaciones: insertar y eliminar ---------- */
// Misma fórmula que cotizador.js, repetida aquí para que la página sea independiente
function calcularTotal(servicio, plan, meses, urgente) {
  const tarifas = [[1200, 2800, 3500], [900, 2200, 2900], [600, 1500, 1900], [1500, 3200, 4000], [800, 1800, 2400]];
  const subtotal = tarifas[servicio][plan] * meses;
  const descuento = meses >= 6 ? 0.15 : (meses >= 3 ? 0.10 : 0);
  const recargo = urgente ? (meses < 2 ? 0.20 : 0.10) : 0;
  return subtotal * (1 - descuento + recargo) * 1.18;
}

$("form-cotizacion").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const idCliente = parseInt($("cot-cliente").value);
  const meses = parseInt($("cot-meses").value);
  if (isNaN(idCliente)) { alert("Primero registra un cliente."); return; }
  if (isNaN(meses) || meses < 1 || meses > 12) { alert("Los meses deben estar entre 1 y 12."); return; }
  const servicio = parseInt($("cot-servicio").value);
  const plan = parseInt($("cot-plan").value);
  const urgente = $("cot-urgente").checked;
  cotizaciones.insertar(new Cotizacion(cotizaciones.siguienteId(), idCliente, servicio, plan, meses, urgente,
    calcularTotal(servicio, plan, meses, urgente)));
  refrescar();
});

$("cuerpo-cotizaciones").addEventListener("click", function (evento) {
  const b = evento.target.closest("[data-borrar-cot]");
  if (b && confirm("¿Eliminar esta cotización?")) {
    cotizaciones.eliminar(parseInt(b.dataset.borrarCot));
    refrescar();
  }
});


/* ---------- BUSCAR y ORDENAR ---------- */
$("buscar-cliente").addEventListener("input", mostrarClientes);

// Los encabezados con data-orden cambian el criterio; un segundo clic invierte el sentido
function activarOrden(idTabla, estado, mostrar) {
  $(idTabla).addEventListener("click", function (evento) {
    const th = evento.target.closest("[data-orden]");
    if (!th) return;
    const campo = th.dataset.orden;
    estado.ascendente = estado.campo === campo ? !estado.ascendente : true;
    estado.campo = campo;
    mostrar();
  });
}
activarOrden("tabla-clientes", ordenClientes, mostrarClientes);
activarOrden("tabla-cotizaciones", ordenCotizaciones, mostrarCotizaciones);

$("restablecer").addEventListener("click", function () {
  if (confirm("Se borrarán los clientes y cotizaciones guardados en este navegador. ¿Continuar?")) {
    localStorage.removeItem(CLAVE_CLIENTES);
    localStorage.removeItem(CLAVE_COTIZACIONES);
    location.reload();
  }
});


/* ---------- INICIO ---------- */
SERVICIOS.forEach(function (s, i) { $("cot-servicio").innerHTML += "<option value='" + i + "'>" + s + "</option>"; });
PLANES.forEach(function (p, i) { $("cot-plan").innerHTML += "<option value='" + i + "'>" + p + "</option>"; });
refrescar();
