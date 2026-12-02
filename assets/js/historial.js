const MAPA_MESES_CORTOS = {
    "ene.": "01", "feb.": "02", "mar.": "03", "abr.": "04",
    "may.": "05", "jun.": "06", "jul.": "07", "ago.": "08",
    "sep.": "09", "oct.": "10", "nov.": "11", "dic.": "12"
};

document.addEventListener("DOMContentLoaded", () => {
    inicializarHistorial();
});

function inicializarHistorial() {
    const formFiltros = document.querySelector("section.panel form");
    const tablaHistorial = document.querySelector("#tabla-historial-titulo + table, .panel table");

    if (!formFiltros || !tablaHistorial) return;

    formFiltros.setAttribute("novalidate", "true");

    const tablaCuerpo = tablaHistorial.querySelector("tbody");
    const selectProyecto = document.getElementById("proyecto");
    const selectEstado = document.getElementById("estado");
    const inputDesde = document.getElementById("desde");
    const inputHasta = document.getElementById("hasta");
    const subtituloTabla = tablaHistorial.querySelector("caption");

    cargarReportesEnviados();

    const textoCaptionOriginal = subtituloTabla ? subtituloTabla.textContent : "";

    formFiltros.addEventListener("submit", (evento) => {
        evento.preventDefault();
        aplicarFiltros();
    });

    [selectProyecto, selectEstado, inputDesde, inputHasta].forEach((control) => {
        control?.addEventListener("change", aplicarFiltros);
    });

    formFiltros.addEventListener("reset", () => {
        setTimeout(() => {
            window.RikimakaUI?.ocultarMensaje("mensaje-historial");
            const filas = tablaCuerpo.querySelectorAll("tr");
            filas.forEach((fila) => fila.classList.remove("oculto"));
            if (subtituloTabla) {
                subtituloTabla.textContent = textoCaptionOriginal || `Mostrando ${filas.length} reportes diarios.`;
            }
        }, 20);
    });

    function cargarReportesEnviados() {
        if (!tablaCuerpo) return;
        const enviados = JSON.parse(localStorage.getItem("rikimaka_reportes_enviados") || "[]");
        if (!Array.isArray(enviados) || enviados.length === 0) return;

        [...enviados].reverse().forEach((rep, idx) => {
            const fila = document.createElement("tr");
            fila.dataset.fechaIso = rep.fechaISO || "";
            if (Array.isArray(rep.estados)) {
                fila.dataset.estados = rep.estados.join(",");
            }

            const tdFecha = document.createElement("td");
            tdFecha.textContent = rep.fechaCorta || rep.fechaISO;

            const tdProyectos = document.createElement("td");
            tdProyectos.textContent = rep.proyectos;

            const tdHoras = document.createElement("td");
            tdHoras.textContent = rep.horas;

            const tdCompletadas = document.createElement("td");
            tdCompletadas.textContent = rep.completadas;

            const tdAcciones = document.createElement("td");
            const enlaceEditar = document.createElement("a");
            enlaceEditar.href = "reporte-diario.html";
            enlaceEditar.textContent = "Editar";
            const spanSr = document.createElement("span");
            spanSr.className = "solo-lector";
            spanSr.textContent = ` reporte enviado #${idx + 1}`;
            enlaceEditar.appendChild(spanSr);
            tdAcciones.appendChild(enlaceEditar);

            fila.append(tdFecha, tdProyectos, tdHoras, tdCompletadas, tdAcciones);
            tablaCuerpo.prepend(fila);
        });
    }

    function convertirFechaTablaAISO(textoFecha) {
        const partes = textoFecha.trim().toLowerCase().split(/\s+/);
        if (partes.length !== 3) return "";
        const dia = partes[0].padStart(2, "0");
        const mes = MAPA_MESES_CORTOS[partes[1]];
        const anio = partes[2];
        if (!mes || !/^\d{4}$/.test(anio)) return "";
        return `${anio}-${mes}-${dia}`;
    }

    function obtenerFechaFilaISO(fila) {
        if (fila.dataset.fechaIso) return fila.dataset.fechaIso;
        const primeraCelda = fila.querySelector("td");
        return primeraCelda ? convertirFechaTablaAISO(primeraCelda.textContent) : "";
    }

    function coincideConEstado(fila, estadoSeleccionado) {
        if (estadoSeleccionado === "Todos") return true;

        if (fila.dataset.estados) {
            return fila.dataset.estados.toLowerCase().includes(estadoSeleccionado.toLowerCase());
        }

        const celdaTareas = fila.querySelectorAll("td")[3];
        if (!celdaTareas) return true;

        const match = celdaTareas.textContent.match(/(\d+)\s+de\s+(\d+)/i);
        if (!match) return true;

        const hechas = parseInt(match[1], 10);
        const total = parseInt(match[2], 10);

        if (estadoSeleccionado === "Completada") return hechas === total;
        if (estadoSeleccionado === "En progreso" || estadoSeleccionado === "Pendiente") return hechas < total;
        if (estadoSeleccionado === "Bloqueada") return hechas === 0;
        return true;
    }

    function aplicarFiltros() {
        const desdeVal = inputDesde ? inputDesde.value : "";
        const hastaVal = inputHasta ? inputHasta.value : "";
        const proyectoSel = selectProyecto ? selectProyecto.value : "Todos";
        const estadoSel = selectEstado ? selectEstado.value : "Todos";

        if (desdeVal && hastaVal && desdeVal > hastaVal) {
            window.RikimakaUI?.mostrarMensaje(
                formFiltros,
                "mensaje-historial",
                "La fecha 'Desde' no puede ser posterior a la fecha 'Hasta'.",
                "error"
            );
            return;
        }

        window.RikimakaUI?.ocultarMensaje("mensaje-historial");

        const filasReportes = tablaCuerpo.querySelectorAll("tr");
        let filasVisibles = 0;

        filasReportes.forEach((fila) => {
            const celdas = fila.querySelectorAll("td");
            const textoProyectos = celdas[1] ? celdas[1].textContent : fila.textContent;
            const fechaISO = obtenerFechaFilaISO(fila);

            const coincideProyecto = proyectoSel === "Todos" || textoProyectos.includes(proyectoSel);
            const coincideDesde = !desdeVal || !fechaISO || fechaISO >= desdeVal;
            const coincideHasta = !hastaVal || !fechaISO || fechaISO <= hastaVal;
            const coincideEstado = coincideConEstado(fila, estadoSel);

            const visible = coincideProyecto && coincideDesde && coincideHasta && coincideEstado;
            fila.classList.toggle("oculto", !visible);
            if (visible) filasVisibles++;
        });

        if (subtituloTabla) {
            subtituloTabla.textContent = `Mostrando ${filasVisibles} de ${filasReportes.length} reportes filtrados dinámicamente.`;
        }
    }
}
