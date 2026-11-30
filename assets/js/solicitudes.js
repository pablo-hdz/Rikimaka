document.addEventListener("DOMContentLoaded", () => {
    inicializarSolicitudes();
});

function inicializarSolicitudes() {
    const contenedorSolicitudes = document.querySelector(".solicitudes-columnas");
    if (!contenedorSolicitudes) return;

    let pendientesCount = 5;
    const encabezadoPendientes = document.querySelector("#pendientes-titulo");
    const pestanas = document.querySelectorAll(".pestanas a");
    const enlaceMenuSolicitudes = document.querySelector(".menu-lateral a[href='solicitudes.html']");
    const tablaAprobadasBody = document.querySelector("#aprobadas tbody");
    const tablaRechazadasBody = document.querySelector("#rechazadas tbody");

    pestanas.forEach((pestana) => {
        pestana.addEventListener("click", () => {
            pestanas.forEach((p) => p.classList.remove("pestana-activa"));
            pestana.classList.add("pestana-activa");
        });
    });

    document.querySelectorAll("a[href='#solicitud-aprobada']").forEach((boton, indice) => {
        boton.addEventListener("click", (evento) => {
            evento.preventDefault();
            procesarDecision(indice, "aprobada");
        });
    });

    document.querySelectorAll("a[href='#solicitud-rechazada']").forEach((boton, indice) => {
        boton.addEventListener("click", (evento) => {
            evento.preventDefault();
            procesarDecision(indice, "rechazada");
        });
    });

    function procesarDecision(indice, estado) {
        const articulo = document.getElementById(`solicitud${indice}`);
        const textareaComentario = document.getElementById(`comentario${indice}`);

        window.RikimakaUI?.ocultarMensaje(`mensaje-solicitud-${indice}`);

        if (estado === "rechazada") {
            const comentario = textareaComentario ? textareaComentario.value.trim() : "";
            if (comentario === "") {
                window.RikimakaUI?.mostrarMensaje(
                    articulo,
                    `mensaje-solicitud-${indice}`,
                    "El comentario para el colaborador es obligatorio cuando se rechaza una solicitud.",
                    "error"
                );
                textareaComentario?.focus();
                return;
            }
        }

        const filasPendientes = document.querySelectorAll(".solicitudes-columnas section:first-child tbody tr");
        const filaPendiente = filasPendientes[indice];
        let nombreColaborador = "el colaborador";
        let departamento = "";
        let fechaInicio = "";
        let fechaFin = "";
        let dias = "";

        if (filaPendiente) {
            const celdas = filaPendiente.querySelectorAll("td");
            if (celdas.length >= 5) {
                const spanSec = celdas[0].querySelector(".dato-secundario");
                departamento = spanSec ? spanSec.textContent.trim() : "";
                nombreColaborador = celdas[0].childNodes[0]?.textContent?.trim() || "el colaborador";
                fechaInicio = celdas[1].textContent.trim();
                fechaFin = celdas[2].textContent.trim();
                dias = celdas[3].textContent.trim();

                const celdaEstado = celdas[4];
                celdaEstado.textContent = estado === "aprobada" ? "● Aprobada" : "⊘ Rechazada";
                celdaEstado.classList.add(estado === "aprobada" ? "texto-exito" : "texto-error");
            }
        }

        const tablaDestino = estado === "aprobada" ? tablaAprobadasBody : tablaRechazadasBody;
        if (tablaDestino && filaPendiente && !filaPendiente.dataset.procesada) {
            const nuevaFila = document.createElement("tr");

            const tdNombre = document.createElement("td");
            tdNombre.textContent = nombreColaborador;
            if (departamento) {
                const spanDepto = document.createElement("span");
                spanDepto.className = "dato-secundario";
                spanDepto.textContent = departamento;
                tdNombre.appendChild(spanDepto);
            }

            const tdInicio = document.createElement("td");
            tdInicio.textContent = fechaInicio;

            const tdFin = document.createElement("td");
            tdFin.textContent = fechaFin;

            const tdDias = document.createElement("td");
            tdDias.textContent = dias;

            const tdEstado = document.createElement("td");
            tdEstado.textContent = estado === "aprobada" ? "● Aprobada" : "⊘ Rechazada";

            nuevaFila.append(tdNombre, tdInicio, tdFin, tdDias, tdEstado);
            tablaDestino.appendChild(nuevaFila);
            filaPendiente.dataset.procesada = "true";
        }

        if (pendientesCount > 0) {
            pendientesCount--;
            if (encabezadoPendientes) {
                encabezadoPendientes.textContent = `Solicitudes pendientes · ${pendientesCount}`;
            }
            if (pestanas[0]) {
                pestanas[0].textContent = `Pendientes (${pendientesCount})`;
            }
            if (enlaceMenuSolicitudes) {
                const icono = enlaceMenuSolicitudes.querySelector("img");
                enlaceMenuSolicitudes.textContent = `Solicitudes · ${pendientesCount}`;
                if (icono) enlaceMenuSolicitudes.prepend(icono);
            }
        }

        const mensajeTarget = document.getElementById(
            estado === "aprobada" ? "solicitud-aprobada" : "solicitud-rechazada"
        );
        if (mensajeTarget) {
            mensajeTarget.classList.add("mensaje-visible", estado === "aprobada" ? "mensaje-exito" : "mensaje-error");
            mensajeTarget.textContent = `Solicitud de ${nombreColaborador} ${estado} con éxito. Notificación enviada.`;
            mensajeTarget.scrollIntoView({ behavior: "smooth" });
        }

        const seccionDecision = document.getElementById(
            estado === "aprobada" ? `aprobar${indice}` : `rechazar${indice}`
        );
        seccionDecision?.classList.add("oculto");

        if (articulo) {
            articulo.querySelectorAll(".fila a.boton").forEach((btn) => {
                btn.classList.add("boton-deshabilitado");
                btn.setAttribute("aria-disabled", "true");
            });
        }
    }
}
