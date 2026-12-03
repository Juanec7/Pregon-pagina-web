
/* ---------- PUNTO l: CONSTANTES, VARIABLES Y TIPOS DE DATOS ---------- */
const IGV = 0.18;                 
const MONEDA = "S/";             
const AGENCIA_ABIERTA = true;     
let clienteNombre = null;         
let ultimaCotizacion;
let ultimosDatos = null; // datos de la última cotización, para guardarla en el panel             

// Arreglo unidimensional: servicios
const servicios = ["Publicidad", "Marketing", "Diseño gráfico", "Estudios de mercado", "Merchandising"];

// Arreglo unidimensional: tipos de plan
const planes = ["Puntual", "Campaña", "Mensual"];

// Arreglo bidimensional: tarifas[servicio][plan] en soles
const tarifas = [
  [1200, 2800, 3500],   // Publicidad
  [900,  2200, 2900],   // Marketing
  [600,  1500, 1900],   // Diseño gráfico
  [1500, 3200, 4000],   // Estudios de mercado
  [800,  1800, 2400]    // Merchandising
];


/* ---------- PUNTO l: MOSTRAR TIPOS EN EL NAVEGADOR ---------- */
function mostrarTipos() {
  const datos = [
    ["IGV", IGV], ["MONEDA", MONEDA], ["AGENCIA_ABIERTA", AGENCIA_ABIERTA],
    ["clienteNombre", clienteNombre], ["ultimaCotizacion", ultimaCotizacion],
    ["servicios", servicios], ["tarifas", tarifas]
  ];
  const cuerpo = document.getElementById("tabla-tipos");
  // Estructura repetitiva FOREACH
  datos.forEach(function (dato) {
    const valor = Array.isArray(dato[1]) ? "[" + dato[1].length + " elementos]" : String(dato[1]);
    const tipo = Array.isArray(dato[1]) ? "array (object)" : typeof dato[1];
    cuerpo.innerHTML += "<tr><td>" + dato[0] + "</td><td>" + valor + "</td><td>" + tipo + "</td></tr>";
  });
}

// Recorre el arreglo 2D con FOR anidados y lo dibuja como tabla
function mostrarTarifas() {
  const cuerpo = document.getElementById("tabla-tarifas");
  let html = "";
  for (let fila = 0; fila < tarifas.length; fila++) {
    html += "<tr><th scope='row'>" + servicios[fila] + "</th>";
    for (let col = 0; col < tarifas[fila].length; col++) {
      html += "<td>" + MONEDA + " " + tarifas[fila][col] + "</td>";
    }
    html += "</tr>";
  }
  cuerpo.innerHTML = html;
}

// Llena los <select> del formulario usando los arreglos 1D
function llenarListas() {
  const selServicio = document.getElementById("servicio");
  const selPlan = document.getElementById("plan");
  servicios.forEach(function (nombre, i) {
    selServicio.innerHTML += "<option value='" + i + "'>" + nombre + "</option>";
  });
  planes.forEach(function (nombre, i) {
    selPlan.innerHTML += "<option value='" + i + "'>" + nombre + "</option>";
  });
}


/* ---------- PUNTO m: FUNCIONES DE CÁLCULO ---------- */

// Decisión ELSE-IF: descuento según cantidad de meses
function obtenerDescuento(meses) {
  if (meses >= 6) {
    return 0.15;
  } else if (meses >= 3) {
    return 0.10;
  } else {
    return 0;
  }
}

// Decisión ANIDADA: recargo por urgencia
function obtenerRecargo(urgente, meses) {
  if (urgente) {
    if (meses < 2) {
      return 0.20;
    } else {
      return 0.10;
    }
  }
  return 0;
}

// Decisión SWITCH-CASE: mensaje según el servicio
function describirServicio(indice) {
  switch (indice) {
    case 0: return "Incluye concepto creativo y plan de medios.";
    case 1: return "Incluye contenidos y reporte mensual.";
    case 2: return "Incluye artes listos para imprenta.";
    case 3: return "Incluye encuesta y trabajo de campo.";
    case 4: return "Incluye diseño y producción de material POP.";
    default: return "Servicio no reconocido.";
  }
}

// Estructura SECUENCIAL + operadores aritméticos (* - + / % **)
function calcular(servicio, plan, meses, urgente) {
  const precio = tarifas[servicio][plan];
  const subtotal = precio * meses;
  const descuento = subtotal * obtenerDescuento(meses);
  const recargo = subtotal * obtenerRecargo(urgente, meses);
  const base = subtotal - descuento + recargo;
  const impuesto = base * IGV;
  const total = base + impuesto;
  return {
    precio: precio, subtotal: subtotal, descuento: descuento, recargo: recargo,
    impuesto: impuesto, total: total,
    cuotaMensual: total / meses,
    mesesPares: meses % 2 === 0,          // operador módulo y comparación
    totalAlCuadrado: Math.round(total ** 2) // operador potencia (solo demostrativo)
  };
}

// Estructura WHILE: cronograma de pagos hasta llegar a saldo 0
function cronograma(total, meses) {
  const cuota = total / meses;
  let saldo = total;
  let mes = 1;
  let html = "";
  while (saldo > 0.01) {
    saldo = saldo - cuota;
    html += "<li>Mes " + mes + ": pagas " + MONEDA + " " + cuota.toFixed(2) +
            " · saldo " + MONEDA + " " + Math.max(saldo, 0).toFixed(2) + "</li>";
    mes++;
  }
  return html;
}

// Salida por navegador: escribe el resultado en la página
function mostrarResultado(servicio, plan, meses, urgente) {
  const r = calcular(servicio, plan, meses, urgente);
  ultimaCotizacion = r;
  ultimosDatos = { servicio: servicio, plan: plan, meses: meses, urgente: urgente, total: r.total };
  document.getElementById("resultado").innerHTML =
    "<h3>" + servicios[servicio] + " · plan " + planes[plan] + "</h3>" +
    "<p>" + describirServicio(servicio) + "</p>" +
    "<table class='tabla tabla-angosta'><tbody>" +
    "<tr><td>Precio por mes</td><td>" + MONEDA + " " + r.precio.toFixed(2) + "</td></tr>" +
    "<tr><td>Subtotal (" + meses + " meses)</td><td>" + MONEDA + " " + r.subtotal.toFixed(2) + "</td></tr>" +
    "<tr><td>Descuento</td><td>- " + MONEDA + " " + r.descuento.toFixed(2) + "</td></tr>" +
    "<tr><td>Recargo por urgencia</td><td>+ " + MONEDA + " " + r.recargo.toFixed(2) + "</td></tr>" +
    "<tr><td>IGV (18%)</td><td>" + MONEDA + " " + r.impuesto.toFixed(2) + "</td></tr>" +
    "<tr><th>Total</th><th>" + MONEDA + " " + r.total.toFixed(2) + "</th></tr>" +
    "<tr><td>¿Meses pares? (operador %)</td><td>" + (r.mesesPares ? "Sí" : "No") + "</td></tr>" +
    "</tbody></table>" +
    "<h3>Cronograma de pagos (while)</h3><ol class='lista'>" + cronograma(r.total, meses) + "</ol>" +
    "<p><button type='button' class='boton boton-chico' id='guardar-cot'>Guardar en el panel de gestión</button> " +
    "<a href='gestion.html'>Ver panel</a></p>";
}


/* ---------- PUNTO m: EVENTOS DEL FORMULARIO ---------- */
document.getElementById("form-cotizador").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const servicio = parseInt(document.getElementById("servicio").value);
  const plan = parseInt(document.getElementById("plan").value);
  const meses = parseInt(document.getElementById("meses").value);
  const urgente = document.getElementById("urgente").checked;

  // Operadores lógicos && y || para validar
  if (isNaN(meses) || meses < 1 || meses > 12) {
    alert("Los meses deben estar entre 1 y 12.");
  } else if (!AGENCIA_ABIERTA && urgente) {
    alert("Hoy no aceptamos pedidos urgentes.");
  } else {
    mostrarResultado(servicio, plan, meses, urgente);
  }
});

// ENTRADA Y SALIDA con prompt, confirm y alert
document.getElementById("cotizar-rapido").addEventListener("click", function () {
  clienteNombre = prompt("¿Cuál es tu nombre?", "");
  if (clienteNombre === null || clienteNombre.trim() === "") {
    alert("Cotización cancelada.");
    return;
  }

  let meses = parseInt(prompt("¿Cuántos meses de servicio? (1 a 12)", "3"));
  // WHILE: vuelve a preguntar hasta que el dato sea válido
  while (isNaN(meses) || meses < 1 || meses > 12) {
    meses = parseInt(prompt("Dato inválido. Escribe un número de 1 a 12:", "3"));
  }

  const urgente = confirm("¿Es un pedido urgente? (Aceptar = sí, Cancelar = no)");
  const r = calcular(0, 1, meses, urgente); // Publicidad, plan Campaña
  alert("Hola " + clienteNombre + ".\nPublicidad · plan Campaña · " + meses +
        " meses\nTotal con IGV: " + MONEDA + " " + r.total.toFixed(2));
  mostrarResultado(0, 1, meses, urgente);
});

document.getElementById("form-cotizador").addEventListener("reset", function (evento) {
  if (!confirm("¿Seguro que quieres limpiar la cotización?")) {
    evento.preventDefault();
  } else {
    document.getElementById("resultado").innerHTML = "";
  }
});


/* ---------- CUARTA ENTREGA: guardar la cotización en el panel (localStorage) ---------- */
document.getElementById("resultado").addEventListener("click", function (evento) {
  if (evento.target.id !== "guardar-cot" || ultimosDatos === null) return;
  try {
    const lista = JSON.parse(localStorage.getItem("pregon_cotizaciones") || "[]");
    let mayor = 0;
    lista.forEach(function (q) { if (q.id > mayor) mayor = q.id; });
    lista.push({ id: mayor + 1, idCliente: 0, servicio: ultimosDatos.servicio, plan: ultimosDatos.plan,
                 meses: ultimosDatos.meses, urgente: ultimosDatos.urgente, total: ultimosDatos.total });
    localStorage.setItem("pregon_cotizaciones", JSON.stringify(lista));
    alert("Cotización guardada. Puedes verla en el panel de gestión.");
  } catch (error) {
    alert("No se pudo guardar en este navegador.");
  }
});


/* ---------- INICIO ---------- */
mostrarTipos();
mostrarTarifas();
llenarListas();
