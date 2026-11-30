document.addEventListener("DOMContentLoaded", () => {
    inicializarCalendario();
    inicializarFormularioFeriado();
});

function inicializarCalendario() {
    const pestanas = document.querySelectorAll(".pestanas a");
    const panelFeriados = document.getElementById("feriados");
    const panelPeriodos = document.getElementById("periodos");

    if (pestanas.length > 0 && panelFeriados && panelPeriodos) {
        pestanas.forEach((pestana) => {
            pestana.addEventListener("click", () => {
                pestanas.forEach((p) => p.classList.remove("pestana-activa"));
                pestana.classList.add("pestana-activa");
            });
        });
    }

    const tablaFeriados = document.querySelector("#feriados table tbody");
    const tituloFeriados = document.getElementById("feriados-titulo");
    if (tablaFeriados) {
        renderizarFeriados();
    }

    const tablaPeriodos = document.querySelector("#periodos table tbody");
    if (tablaPeriodos) {
        renderizarPeriodos();
    }

    function actualizarContadorFeriados() {
        if (!tituloFeriados || !tablaFeriados) return;
        const total = tablaFeriados.querySelectorAll("tr").length;
        tituloFeriados.textContent = `Feriados 2026 · ${total} registrados`;
    }

    function renderizarFeriados() {
        const guardados = JSON.parse(localStorage.getItem("rikimaka_feriados") || "[]");
        const eliminadosBase = JSON.parse(localStorage.getItem("rikimaka_feriados_eliminados") || "[]");
        const feriadosBase = window.RikimakaUI ? window.RikimakaUI.obtenerFeriadosBase() : [];

        tablaFeriados.innerHTML = "";

        feriadosBase
            .filter((f) => !eliminadosBase.includes(f.fecha))
            .forEach((feriado) => tablaFeriados.appendChild(crearFilaFeriado(feriado, true)));

        guardados.forEach((feriado) => tablaFeriados.appendChild(crearFilaFeriado(feriado, false)));

        actualizarContadorFeriados();
    }

    function crearFilaFeriado(feriado, esBase) {
        const fila = document.createElement("tr");

        const tdFecha = document.createElement("td");
        tdFecha.textContent = window.RikimakaUI
            ? window.RikimakaUI.formatearFechaCorta(feriado.fecha)
            : feriado.fecha;

        const tdDesc = document.createElement("td");
        tdDesc.textContent = feriado.descripcion;

        const tdAcciones = document.createElement("td");
        const enlaceEditar = document.createElement("a");
        enlaceEditar.href = `formulario-feriado.html?editar=${encodeURIComponent(feriado.fecha)}`;
        enlaceEditar.textContent = "Editar";

        const separador = document.createTextNode(" · ");

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.className = "secundario";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.setAttribute("aria-label", `Eliminar ${feriado.descripcion}`);

        btnEliminar.addEventListener("click", () => {
            if (esBase) {
                const eliminados = JSON.parse(localStorage.getItem("rikimaka_feriados_eliminados") || "[]");
                if (!eliminados.includes(feriado.fecha)) {
                    eliminados.push(feriado.fecha);
                    localStorage.setItem("rikimaka_feriados_eliminados", JSON.stringify(eliminados));
                }
            } else {
                const actuales = JSON.parse(localStorage.getItem("rikimaka_feriados") || "[]");
                const restantes = actuales.filter((item) => item.id !== feriado.id && item.fecha !== feriado.fecha);
                localStorage.setItem("rikimaka_feriados", JSON.stringify(restantes));
            }

            if (fila.parentNode === tablaFeriados) {
                tablaFeriados.removeChild(fila);
            }
            actualizarContadorFeriados();
        });

        tdAcciones.append(enlaceEditar, separador, btnEliminar);
        fila.append(tdFecha, tdDesc, tdAcciones);
        return fila;
    }

    function renderizarPeriodos() {
        const periodosGuardados = JSON.parse(localStorage.getItem("rikimaka_periodos") || "[]");
        periodosGuardados.forEach((periodo) => {
            const fila = document.createElement("tr");

            const tdInicio = document.createElement("td");
            tdInicio.textContent = window.RikimakaUI
                ? window.RikimakaUI.formatearFechaCorta(periodo.inicio)
                : periodo.inicio;

            const tdFin = document.createElement("td");
            tdFin.textContent = window.RikimakaUI
                ? window.RikimakaUI.formatearFechaCorta(periodo.fin)
                : periodo.fin;

            const tdDesc = document.createElement("td");
            tdDesc.textContent = periodo.descripcion;

            fila.append(tdInicio, tdFin, tdDesc);
            tablaPeriodos.appendChild(fila);
        });
    }
}

function inicializarFormularioFeriado() {
    const formFeriado = document.querySelector("#agregar-feriado form");
    const formPeriodo = document.querySelector("#agregar-periodo form");

    if (formFeriado) {
        formFeriado.setAttribute("novalidate", "true");
        const inputFecha = document.getElementById("fecha");
        const inputDescripcion = document.getElementById("descripcion");
        const tituloForm = document.getElementById("form-feriado-titulo");

        const params = new URLSearchParams(window.location.search);
        const fechaEditar = params.get("editar");

        if (fechaEditar && inputFecha && inputDescripcion) {
            const todos = window.RikimakaUI ? window.RikimakaUI.obtenerFeriados() : [];
            const encontrado = todos.find((f) => f.fecha === fechaEditar);
            if (encontrado) {
                inputFecha.value = encontrado.fecha;
                inputDescripcion.value = encontrado.descripcion;
                if (tituloForm) tituloForm.textContent = "Editar feriado";
            }
        }

        [inputFecha, inputDescripcion].forEach((el) => {
            el?.addEventListener("input", () => window.RikimakaUI?.ocultarMensaje("mensaje-feriado"));
        });

        formFeriado.addEventListener("submit", (evento) => {
            if (!inputFecha || !inputDescripcion) return;

            const fecha = inputFecha.value;
            const descripcion = inputDescripcion.value.trim();

            if (!fecha || descripcion === "") {
                evento.preventDefault();
                window.RikimakaUI?.mostrarMensaje(
                    formFeriado,
                    "mensaje-feriado",
                    "Debes ingresar tanto la fecha como la descripción del feriado.",
                    "error"
                );
                if (!fecha) inputFecha.focus();
                else inputDescripcion.focus();
                return;
            }

            const existentes = window.RikimakaUI ? window.RikimakaUI.obtenerFeriados() : [];
            const duplicado = existentes.some((f) => f.fecha === fecha && f.fecha !== fechaEditar);
            if (duplicado) {
                evento.preventDefault();
                window.RikimakaUI?.mostrarMensaje(
                    formFeriado,
                    "mensaje-feriado",
                    "Ya existe un feriado registrado para esa fecha. No se permiten duplicados.",
                    "error"
                );
                inputFecha.focus();
                return;
            }

            const feriadosGuardados = JSON.parse(localStorage.getItem("rikimaka_feriados") || "[]");

            if (fechaEditar) {
                // Si se edita un feriado base, se oculta el original y se guarda el editado
                const esBase = (window.RikimakaUI?.obtenerFeriadosBase() || []).some((f) => f.fecha === fechaEditar);
                if (esBase) {
                    const eliminados = JSON.parse(localStorage.getItem("rikimaka_feriados_eliminados") || "[]");
                    if (!eliminados.includes(fechaEditar)) {
                        eliminados.push(fechaEditar);
                        localStorage.setItem("rikimaka_feriados_eliminados", JSON.stringify(eliminados));
                    }
                    feriadosGuardados.push({ id: `fer-${Date.now()}`, fecha, descripcion });
                } else {
                    const idxEditado = feriadosGuardados.findIndex((f) => f.fecha === fechaEditar);
                    if (idxEditado !== -1) {
                        feriadosGuardados[idxEditado].fecha = fecha;
                        feriadosGuardados[idxEditado].descripcion = descripcion;
                    } else {
                        feriadosGuardados.push({ id: `fer-${Date.now()}`, fecha, descripcion });
                    }
                }
            } else {
                feriadosGuardados.push({ id: `fer-${Date.now()}`, fecha, descripcion });
            }

            localStorage.setItem("rikimaka_feriados", JSON.stringify(feriadosGuardados));
        });
    }

    if (formPeriodo) {
        formPeriodo.setAttribute("novalidate", "true");
        const inputInicio = document.getElementById("periodo-inicio");
        const inputFin = document.getElementById("periodo-fin");
        const inputDescripcion = document.getElementById("periodo-descripcion");

        [inputInicio, inputFin, inputDescripcion].forEach((el) => {
            el?.addEventListener("input", () => window.RikimakaUI?.ocultarMensaje("mensaje-periodo"));
        });

        formPeriodo.addEventListener("submit", (evento) => {
            if (!inputInicio || !inputFin || !inputDescripcion) return;

            const inicio = inputInicio.value;
            const fin = inputFin.value;
            const descripcion = inputDescripcion.value.trim();

            if (!inicio || !fin || descripcion === "") {
                evento.preventDefault();
                window.RikimakaUI?.mostrarMensaje(
                    formPeriodo,
                    "mensaje-periodo",
                    "Debes completar las fechas de inicio, fin y la descripción del período.",
                    "error"
                );
                if (!inicio) inputInicio.focus();
                else if (!fin) inputFin.focus();
                else inputDescripcion.focus();
                return;
            }

            if (inicio > fin) {
                evento.preventDefault();
                window.RikimakaUI?.mostrarMensaje(
                    formPeriodo,
                    "mensaje-periodo",
                    "La fecha de inicio del período no puede ser posterior a la fecha de fin.",
                    "error"
                );
                inputInicio.focus();
                return;
            }

            const periodosGuardados = JSON.parse(localStorage.getItem("rikimaka_periodos") || "[]");
            periodosGuardados.push({ inicio, fin, descripcion });
            localStorage.setItem("rikimaka_periodos", JSON.stringify(periodosGuardados));
        });
    }
}
