const PROYECTOS_DISPONIBLES = [
    "PRJ-014 Portal de clientes",
    "PRJ-021 App de inventario",
    "PRJ-009 Soporte interno"
];

const ESTADOS_ACTIVIDAD = [
    "○ Pendiente",
    "◐ En progreso",
    "● Completada",
    "⊘ Bloqueada"
];

document.addEventListener("DOMContentLoaded", () => {
    inicializarReportesDiarios();
    inicializarConfirmacionReporte();
});

function inicializarReportesDiarios() {
    const formReporte = document.querySelector("form[action='confirmar-reporte.html']");
    const tablaCuerpo = document.querySelector(".tabla-actividades tbody");

    if (!formReporte || !tablaCuerpo) return;

    formReporte.setAttribute("novalidate", "true");

    const inputFecha = document.getElementById("fecha-reporte");
    const contadorActividades = formReporte.querySelector(".entre span");
    // Contador incremental para evitar IDs duplicados tras eliminar filas intermedias
    let siguienteIndice = tablaCuerpo.querySelectorAll("tr").length + 1;

    restaurarBorradorSiExiste();
    configurarFilasExistentes();

    const botonesSecundarios = formReporte.querySelectorAll("button.secundario");
    botonesSecundarios.forEach((btn) => {
        if (btn.textContent.includes("Agregar actividad")) {
            btn.removeAttribute("disabled");
            btn.addEventListener("click", agregarNuevaActividad);
        } else if (btn.textContent.includes("Guardar borrador")) {
            btn.removeAttribute("disabled");
            btn.addEventListener("click", guardarBorrador);
        }
    });

    const notaInformativa = formReporte.querySelector(".nota");
    if (notaInformativa) {
        notaInformativa.textContent = "Interactividad activa: puedes agregar, editar, eliminar actividades y guardar un borrador.";
        notaInformativa.classList.add("texto-exito");
    }

    actualizarResumenReporte();

    formReporte.addEventListener("submit", (evento) => {
        if (!validarFormularioReporte()) {
            evento.preventDefault();
            return;
        }
        sessionStorage.setItem("rikimaka_reporte_actual", JSON.stringify(recopilarDatosReporte()));
    });

    function configurarFilasExistentes() {
        tablaCuerpo.querySelectorAll("tr").forEach((fila, idx) => {
            const btnEliminar = fila.querySelector("button.secundario");
            if (btnEliminar) {
                btnEliminar.removeAttribute("disabled");
                btnEliminar.textContent = "Eliminar";
                btnEliminar.setAttribute("aria-label", `Eliminar actividad ${idx + 1}`);
                btnEliminar.onclick = () => eliminarActividad(fila);
            }
            asociarEventosFila(fila);
        });
    }

    function asociarEventosFila(fila) {
        const inputHoras = fila.querySelector("input[type='number']");
        const inputDesc = fila.querySelector("input[type='text']");

        inputHoras?.addEventListener("input", () => {
            window.RikimakaUI?.ocultarMensaje("mensaje-reporte");
            recalcularTotalHoras();
        });
        inputDesc?.addEventListener("input", () => {
            window.RikimakaUI?.ocultarMensaje("mensaje-reporte");
        });
    }

    function crearSelect(id, name, opciones, seleccionado) {
        const select = document.createElement("select");
        select.id = id;
        select.name = name;
        opciones.forEach((opTexto) => {
            const option = document.createElement("option");
            option.textContent = opTexto;
            if (opTexto === seleccionado) option.selected = true;
            select.appendChild(option);
        });
        return select;
    }

    function construirFila(datos = {}) {
        const idx = siguienteIndice++;
        const fila = document.createElement("tr");

        const tdProyecto = document.createElement("td");
        const lblProyecto = document.createElement("label");
        lblProyecto.className = "solo-lector";
        lblProyecto.htmlFor = `proyecto${idx}`;
        lblProyecto.textContent = `Proyecto de la actividad ${idx}`;
        tdProyecto.append(
            lblProyecto,
            crearSelect(`proyecto${idx}`, `proyecto${idx}`, PROYECTOS_DISPONIBLES, datos.proyecto || PROYECTOS_DISPONIBLES[0])
        );

        const tdActividad = document.createElement("td");
        const lblActividad = document.createElement("label");
        lblActividad.className = "solo-lector";
        lblActividad.htmlFor = `actividad${idx}`;
        lblActividad.textContent = `Descripción de la actividad ${idx}`;
        const inputActividad = document.createElement("input");
        inputActividad.id = `actividad${idx}`;
        inputActividad.name = `actividad${idx}`;
        inputActividad.type = "text";
        inputActividad.placeholder = "Escribe la descripción...";
        inputActividad.required = true;
        inputActividad.value = datos.actividad || "";
        tdActividad.append(lblActividad, inputActividad);

        const tdHoras = document.createElement("td");
        const lblHoras = document.createElement("label");
        lblHoras.className = "solo-lector";
        lblHoras.htmlFor = `horas${idx}`;
        lblHoras.textContent = `Horas de la actividad ${idx}`;
        const inputHoras = document.createElement("input");
        inputHoras.id = `horas${idx}`;
        inputHoras.name = `horas${idx}`;
        inputHoras.type = "number";
        inputHoras.min = "0.5";
        inputHoras.max = "24";
        inputHoras.step = "0.5";
        inputHoras.required = true;
        inputHoras.value = datos.horas !== undefined ? datos.horas : "1";
        tdHoras.append(lblHoras, inputHoras);

        const tdEstado = document.createElement("td");
        const lblEstado = document.createElement("label");
        lblEstado.className = "solo-lector";
        lblEstado.htmlFor = `estado${idx}`;
        lblEstado.textContent = `Estado de la actividad ${idx}`;
        tdEstado.append(
            lblEstado,
            crearSelect(`estado${idx}`, `estado${idx}`, ESTADOS_ACTIVIDAD, datos.estado || ESTADOS_ACTIVIDAD[0])
        );

        const tdAcciones = document.createElement("td");
        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "secundario";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.setAttribute("aria-label", `Eliminar actividad ${idx}`);
        btnEliminar.addEventListener("click", () => eliminarActividad(fila));
        tdAcciones.appendChild(btnEliminar);

        fila.append(tdProyecto, tdActividad, tdHoras, tdEstado, tdAcciones);
        asociarEventosFila(fila);
        return fila;
    }

    function agregarNuevaActividad() {
        window.RikimakaUI?.ocultarMensaje("mensaje-reporte");
        const nuevaFila = construirFila();
        tablaCuerpo.appendChild(nuevaFila);
        actualizarResumenReporte();
        nuevaFila.querySelector("input[type='text']")?.focus();
    }

    function eliminarActividad(fila) {
        if (tablaCuerpo.querySelectorAll("tr").length <= 1) {
            window.RikimakaUI?.mostrarMensaje(
                formReporte,
                "mensaje-reporte",
                "Debe existir al menos una actividad en el reporte diario.",
                "error"
            );
            return;
        }

        window.RikimakaUI?.ocultarMensaje("mensaje-reporte");
        tablaCuerpo.removeChild(fila);
        actualizarResumenReporte();
    }

    function actualizarResumenReporte() {
        const cantidad = tablaCuerpo.querySelectorAll("tr").length;
        if (contadorActividades) {
            contadorActividades.textContent = `${cantidad} ${cantidad === 1 ? "actividad" : "actividades"}`;
        }
        recalcularTotalHoras();
    }

    function recalcularTotalHoras() {
        let total = 0;
        tablaCuerpo.querySelectorAll("input[type='number']").forEach((input) => {
            const valor = parseFloat(input.value);
            if (!Number.isNaN(valor) && valor > 0) total += valor;
        });

        const totalRedondeado = Math.round(total * 100) / 100;
        const tituloTotal = document.querySelector(".entre h3");
        if (tituloTotal) {
            tituloTotal.textContent = `Total del día: ${totalRedondeado} h`;
            tituloTotal.classList.toggle("texto-error", totalRedondeado > 24);
        }

        return totalRedondeado;
    }

    function recopilarDatosReporte() {
        const actividades = [];
        tablaCuerpo.querySelectorAll("tr").forEach((fila) => {
            const selects = fila.querySelectorAll("select");
            const inputDesc = fila.querySelector("input[type='text']");
            const inputHoras = fila.querySelector("input[type='number']");

            actividades.push({
                proyecto: selects[0] ? selects[0].value : "",
                actividad: inputDesc ? inputDesc.value.trim() : "",
                horas: inputHoras ? parseFloat(inputHoras.value) || 0 : 0,
                estado: selects[1] ? selects[1].value : ""
            });
        });

        return {
            fecha: inputFecha ? inputFecha.value : "",
            totalHoras: recalcularTotalHoras(),
            actividades
        };
    }

    function validarFormularioReporte() {
        if (!inputFecha || !inputFecha.value) {
            window.RikimakaUI?.mostrarMensaje(formReporte, "mensaje-reporte", "Debes seleccionar la fecha del reporte.", "error");
            inputFecha?.focus();
            return false;
        }

        const filas = tablaCuerpo.querySelectorAll("tr");
        for (let i = 0; i < filas.length; i++) {
            const inputDesc = filas[i].querySelector("input[type='text']");
            const inputHoras = filas[i].querySelector("input[type='number']");

            if (!inputDesc || inputDesc.value.trim() === "") {
                window.RikimakaUI?.mostrarMensaje(
                    formReporte,
                    "mensaje-reporte",
                    `La actividad #${i + 1} requiere una descripción obligatoria.`,
                    "error"
                );
                inputDesc?.focus();
                return false;
            }

            const horas = inputHoras ? parseFloat(inputHoras.value) : NaN;
            if (Number.isNaN(horas) || horas < 0.5 || horas > 24) {
                window.RikimakaUI?.mostrarMensaje(
                    formReporte,
                    "mensaje-reporte",
                    `Las horas de la actividad #${i + 1} deben estar entre 0.5 y 24.`,
                    "error"
                );
                inputHoras?.focus();
                return false;
            }
        }

        const total = recalcularTotalHoras();
        if (total <= 0) {
            window.RikimakaUI?.mostrarMensaje(
                formReporte,
                "mensaje-reporte",
                "Debes registrar al menos una actividad con horas mayores a cero.",
                "error"
            );
            return false;
        }

        if (total > 24) {
            window.RikimakaUI?.mostrarMensaje(
                formReporte,
                "mensaje-reporte",
                "El total de horas no puede superar las 24 horas permitidas por día.",
                "error"
            );
            return false;
        }

        return true;
    }

    function guardarBorrador() {
        localStorage.setItem("rikimaka_reporte_borrador", JSON.stringify(recopilarDatosReporte()));
        window.RikimakaUI?.mostrarMensaje(
            formReporte,
            "mensaje-reporte",
            "Borrador guardado en el navegador. Puedes continuar editando más tarde.",
            "exito"
        );
    }

    function restaurarBorradorSiExiste() {
        const borradorRaw = localStorage.getItem("rikimaka_reporte_borrador");
        if (!borradorRaw) return;

        try {
            const borrador = JSON.parse(borradorRaw);
            if (borrador.fecha && inputFecha) inputFecha.value = borrador.fecha;
            if (Array.isArray(borrador.actividades) && borrador.actividades.length > 0) {
                tablaCuerpo.innerHTML = "";
                borrador.actividades.forEach((act) => tablaCuerpo.appendChild(construirFila(act)));
                window.RikimakaUI?.mostrarMensaje(
                    formReporte,
                    "mensaje-reporte",
                    "Se cargó tu borrador guardado anteriormente.",
                    "exito"
                );
            }
        } catch {
            localStorage.removeItem("rikimaka_reporte_borrador");
        }
    }
}

function inicializarConfirmacionReporte() {
    const seccionConfirmacion = document.querySelector("article.confirmacion");
    const tablaResumen = seccionConfirmacion?.querySelector("table tbody");
    const botonEnviar = document.querySelector("a[href='historial.html#reporte-enviado']");

    if (!seccionConfirmacion || !tablaResumen || !botonEnviar) return;

    const datosRaw = sessionStorage.getItem("rikimaka_reporte_actual");
    let reporteActual = null;
    if (datosRaw) {
        try {
            reporteActual = JSON.parse(datosRaw);
        } catch {
            reporteActual = null;
        }
    }

    if (reporteActual && Array.isArray(reporteActual.actividades)) {
        const descripcion = seccionConfirmacion.querySelector(".descripcion");
        const fechaTexto = window.RikimakaUI
            ? window.RikimakaUI.formatearFechaLarga(reporteActual.fecha)
            : reporteActual.fecha;

        if (descripcion) {
            const cant = reporteActual.actividades.length;
            descripcion.textContent = `${fechaTexto} · ${cant} ${cant === 1 ? "actividad" : "actividades"} · ${reporteActual.totalHoras} horas`;
        }

        tablaResumen.innerHTML = "";
        reporteActual.actividades.forEach((item) => {
            const fila = document.createElement("tr");
            [item.proyecto, item.actividad, `${item.horas} h`, item.estado].forEach((texto) => {
                const td = document.createElement("td");
                td.textContent = texto;
                fila.appendChild(td);
            });
            tablaResumen.appendChild(fila);
        });
    }

    botonEnviar.addEventListener("click", () => {
        if (reporteActual && Array.isArray(reporteActual.actividades)) {
            const enviados = JSON.parse(localStorage.getItem("rikimaka_reportes_enviados") || "[]");
            const codigos = [...new Set(reporteActual.actividades.map((a) => a.proyecto.split(" ")[0]))].join(", ");
            const completadas = reporteActual.actividades.filter((a) => a.estado.includes("Completada")).length;
            const estados = [...new Set(reporteActual.actividades.map((a) => a.estado.replace(/^[^\wÁÉÍÓÚáéíóú]+/, "").trim()))];

            enviados.unshift({
                fechaISO: reporteActual.fecha,
                fechaCorta: window.RikimakaUI
                    ? window.RikimakaUI.formatearFechaCorta(reporteActual.fecha)
                    : reporteActual.fecha,
                proyectos: codigos,
                horas: `${reporteActual.totalHoras} h`,
                completadas: `${completadas} de ${reporteActual.actividades.length}`,
                estados
            });

            localStorage.setItem("rikimaka_reportes_enviados", JSON.stringify(enviados));
            localStorage.removeItem("rikimaka_reporte_borrador");
            sessionStorage.removeItem("rikimaka_reporte_actual");
        }
    });
}
