document.addEventListener("DOMContentLoaded", () => {
    inicializarVacaciones();
    inicializarConfirmacionVacaciones();
});

function inicializarVacaciones() {
    const inputInicio = document.querySelector("#inicio");
    const inputFin = document.querySelector("#fin");
    const formVacaciones = document.querySelector("form[action='confirmar-vacaciones.html']");

    if (!inputInicio || !inputFin || !formVacaciones) return;

    formVacaciones.setAttribute("novalidate", "true");

    const DIAS_DISPONIBLES_TOTALES = 12;
    const FECHA_MINIMA_PERMITIDA = "2026-10-15";

    const fechasFeriados = new Set(
        (window.RikimakaUI ? window.RikimakaUI.obtenerFeriados() : []).map((f) => f.fecha)
    );
    if (fechasFeriados.size === 0) {
        fechasFeriados.add("2026-10-12");
        fechasFeriados.add("2026-12-01");
        fechasFeriados.add("2026-12-25");
    }

    [inputInicio, inputFin].forEach((campo) => {
        campo.addEventListener("change", () => {
            window.RikimakaUI?.ocultarMensaje("mensaje-vacaciones");
            recalcularDiasVacaciones();
        });
    });

    habilitarClicksCalendario();
    recalcularDiasVacaciones();

    formVacaciones.addEventListener("submit", (evento) => {
        const resultado = validarFechasVacaciones();
        if (!resultado.valido) {
            evento.preventDefault();
            return;
        }

        const comentario = document.querySelector("#comentario");
        sessionStorage.setItem("rikimaka_vac_inicio", inputInicio.value);
        sessionStorage.setItem("rikimaka_vac_fin", inputFin.value);
        sessionStorage.setItem("rikimaka_vac_dias", String(resultado.diasHabiles));
        sessionStorage.setItem("rikimaka_vac_restantes", String(resultado.diasRestantes));
        sessionStorage.setItem("rikimaka_vac_comentario", comentario ? comentario.value.trim() : "");
    });

    function formatearISO(fecha) {
        const y = fecha.getFullYear();
        const m = String(fecha.getMonth() + 1).padStart(2, "0");
        const d = String(fecha.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function calcularDiasHabiles(inicioVal, finVal) {
        if (!inicioVal || !finVal) return 0;

        const inicio = new Date(`${inicioVal}T00:00:00`);
        const fin = new Date(`${finVal}T00:00:00`);
        if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime()) || inicio > fin) return 0;

        let diasHabiles = 0;
        const fechaActual = new Date(inicio);

        while (fechaActual <= fin) {
            const diaSemana = fechaActual.getDay();
            if (diaSemana !== 0 && diaSemana !== 6 && !fechasFeriados.has(formatearISO(fechaActual))) {
                diasHabiles++;
            }
            fechaActual.setDate(fechaActual.getDate() + 1);
        }

        return diasHabiles;
    }

    function recalcularDiasVacaciones() {
        const diasHabiles = calcularDiasHabiles(inputInicio.value, inputFin.value);
        const diasRestantes = DIAS_DISPONIBLES_TOTALES - diasHabiles;
        actualizarTablaResumen(diasHabiles, DIAS_DISPONIBLES_TOTALES, diasRestantes);
        actualizarCalendarioVisual(inputInicio.value, inputFin.value);
    }

    function actualizarTablaResumen(solicitados, disponibles, restantes) {
        const celdasDatos = document.querySelectorAll(".datos td");
        if (celdasDatos.length >= 3) {
            celdasDatos[0].textContent = String(solicitados);
            celdasDatos[1].textContent = String(disponibles);
            celdasDatos[2].textContent = String(restantes);
            celdasDatos[2].classList.toggle("texto-error", restantes < 0);
        }
    }

    function actualizarCalendarioVisual(inicioVal, finVal) {
        document.querySelectorAll("table.calendario tbody td:not(.vacio)").forEach((celda) => {
            if (celda.classList.contains("fin-semana") || celda.classList.contains("feriado") || celda.classList.contains("no-disponible")) {
                return;
            }

            const numeroDia = parseInt(celda.textContent, 10);
            if (Number.isNaN(numeroDia)) return;

            const isoCelda = `2026-10-${String(numeroDia).padStart(2, "0")}`;
            const estaSeleccionado = Boolean(inicioVal && finVal && isoCelda >= inicioVal && isoCelda <= finVal);

            celda.classList.remove("seleccionado", "periodo-permitido");
            const simbolo = celda.querySelector(".simbolo");
            const etiquetaLector = celda.querySelector(".solo-lector");

            if (estaSeleccionado) {
                celda.classList.add("seleccionado");
                if (simbolo) simbolo.textContent = "●";
                if (etiquetaLector) etiquetaLector.textContent = "Seleccionado";
            } else {
                celda.classList.add("periodo-permitido");
                if (simbolo) simbolo.textContent = "✓";
                if (etiquetaLector) etiquetaLector.textContent = "Período permitido";
            }
        });
    }

    function habilitarClicksCalendario() {
        document.querySelectorAll("table.calendario tbody td.periodo-permitido, table.calendario tbody td.seleccionado").forEach((celda) => {
            celda.classList.add("celda-seleccionable");
            celda.title = "Haz clic para seleccionar esta fecha en octubre 2026";
            celda.addEventListener("click", () => {
                const numeroDia = parseInt(celda.textContent, 10);
                if (Number.isNaN(numeroDia)) return;
                const isoSeleccionado = `2026-10-${String(numeroDia).padStart(2, "0")}`;

                if (!inputInicio.value || isoSeleccionado < inputInicio.value || (inputInicio.value && inputFin.value && inputInicio.value !== inputFin.value)) {
                    inputInicio.value = isoSeleccionado;
                    inputFin.value = isoSeleccionado;
                } else {
                    inputFin.value = isoSeleccionado;
                }

                window.RikimakaUI?.ocultarMensaje("mensaje-vacaciones");
                recalcularDiasVacaciones();
            });
        });
    }

    function validarFechasVacaciones() {
        const inicioVal = inputInicio.value;
        const finVal = inputFin.value;

        if (!inicioVal || !finVal) {
            window.RikimakaUI?.mostrarMensaje(
                formVacaciones,
                "mensaje-vacaciones",
                "Debes seleccionar tanto la fecha de inicio como la fecha de fin.",
                "error"
            );
            if (!inicioVal) inputInicio.focus();
            else inputFin.focus();
            return { valido: false };
        }

        if (inicioVal > finVal) {
            window.RikimakaUI?.mostrarMensaje(
                formVacaciones,
                "mensaje-vacaciones",
                "La fecha de inicio no puede ser posterior a la fecha de fin.",
                "error"
            );
            inputInicio.focus();
            return { valido: false };
        }

        if (inicioVal < FECHA_MINIMA_PERMITIDA) {
            window.RikimakaUI?.mostrarMensaje(
                formVacaciones,
                "mensaje-vacaciones",
                "Las solicitudes deben estar dentro del período permitido (a partir del 15 de octubre de 2026).",
                "error"
            );
            inputInicio.focus();
            return { valido: false };
        }

        const diasHabiles = calcularDiasHabiles(inicioVal, finVal);
        if (diasHabiles <= 0) {
            window.RikimakaUI?.mostrarMensaje(
                formVacaciones,
                "mensaje-vacaciones",
                "El rango seleccionado no incluye días hábiles laborales.",
                "error"
            );
            inputInicio.focus();
            return { valido: false };
        }

        const diasRestantes = DIAS_DISPONIBLES_TOTALES - diasHabiles;
        if (diasRestantes < 0) {
            window.RikimakaUI?.mostrarMensaje(
                formVacaciones,
                "mensaje-vacaciones",
                `No tienes suficientes días disponibles. Tienes ${DIAS_DISPONIBLES_TOTALES} días y estás solicitando ${diasHabiles}.`,
                "error"
            );
            return { valido: false };
        }

        return { valido: true, diasHabiles, diasRestantes };
    }
}

function inicializarConfirmacionVacaciones() {
    const seccionConfirmacion = document.querySelector("article.confirmacion");
    const celdasResumen = seccionConfirmacion?.querySelectorAll(".datos td");
    const botonEnviar = document.querySelector("a[href='colaborador.html#solicitud-enviada']");

    if (!seccionConfirmacion || !celdasResumen || celdasResumen.length < 5 || !botonEnviar) return;

    const inicio = sessionStorage.getItem("rikimaka_vac_inicio");
    const fin = sessionStorage.getItem("rikimaka_vac_fin");
    const dias = sessionStorage.getItem("rikimaka_vac_dias");
    const restantes = sessionStorage.getItem("rikimaka_vac_restantes");
    const comentario = sessionStorage.getItem("rikimaka_vac_comentario");

    if (inicio && fin) {
        celdasResumen[0].textContent = window.RikimakaUI ? window.RikimakaUI.formatearFechaLarga(inicio) : inicio;
        celdasResumen[1].textContent = window.RikimakaUI ? window.RikimakaUI.formatearFechaLarga(fin) : fin;
        if (dias !== null) celdasResumen[2].textContent = dias;
        if (restantes !== null) celdasResumen[3].textContent = restantes;
        celdasResumen[4].textContent = comentario && comentario !== "" ? comentario : "Sin comentario";
    }
}
