const DATOS_PERIODO = {
    "Octubre 2026": {
        proyectos: {
            "PRJ-014": { reales: 452, pres: 400 },
            "PRJ-021": { reales: 210, pres: 300 },
            "PRJ-009": { reales: 238, pres: 200 },
            "PRJ-030": { reales: 260, pres: 250 },
            "PRJ-018": { reales: 310, pres: 500 }
        },
        indicadores: [
            { valor: "87 %", apoyo: "+4 % frente a septiembre" },
            { valor: "92 %", apoyo: "Meta: 85 %" },
            { valor: "6.8 h", apoyo: "por colaborador" },
            { valor: "⚠ 4", apoyo: "Requieren atención" }
        ]
    },
    "Septiembre 2026": {
        proyectos: {
            "PRJ-014": { reales: 380, pres: 400 },
            "PRJ-021": { reales: 195, pres: 300 },
            "PRJ-009": { reales: 185, pres: 200 },
            "PRJ-030": { reales: 240, pres: 250 },
            "PRJ-018": { reales: 290, pres: 500 }
        },
        indicadores: [
            { valor: "83 %", apoyo: "Cierre de septiembre" },
            { valor: "88 %", apoyo: "Meta: 85 %" },
            { valor: "6.5 h", apoyo: "por colaborador" },
            { valor: "2", apoyo: "Resueltas en octubre" }
        ]
    }
};

document.addEventListener("DOMContentLoaded", () => {
    inicializarEstadisticas();
});

function inicializarEstadisticas() {
    const formFiltros = document.querySelector("form[action='estadisticas.html']");
    const selectPeriodo = document.getElementById("periodo");
    const selectProyecto = document.getElementById("proyecto");
    const seccionEficiencia = document.getElementById("eficiencia");
    const btnExportar = document.querySelector(".entre button.secundario");

    if (!formFiltros || !seccionEficiencia) return;

    if (btnExportar) {
        btnExportar.removeAttribute("disabled");
        btnExportar.addEventListener("click", () => {
            window.RikimakaUI?.mostrarMensaje(
                formFiltros.parentElement,
                "mensaje-estadisticas",
                `Reporte de ${selectPeriodo?.value || "Octubre 2026"} (${selectProyecto?.value || "Todos los proyectos"}) preparado para impresión o descarga.`,
                "exito"
            );
            window.print();
        });
    }

    const notaPanelFiltros = formFiltros.parentElement?.querySelector(".nota");
    if (notaPanelFiltros) {
        notaPanelFiltros.textContent = "Filtros dinámicos e impresión de reporte activos.";
        notaPanelFiltros.classList.add("texto-exito");
    }

    formFiltros.addEventListener("submit", (evento) => {
        evento.preventDefault();
        aplicarFiltrosEstadisticas();
    });

    selectPeriodo?.addEventListener("change", aplicarFiltrosEstadisticas);
    selectProyecto?.addEventListener("change", aplicarFiltrosEstadisticas);

    function aplicarFiltrosEstadisticas() {
        const periodoSel = selectPeriodo ? selectPeriodo.value : "Octubre 2026";
        const proyectoSel = selectProyecto ? selectProyecto.value : "Todos los proyectos";
        const datosPeriodo = DATOS_PERIODO[periodoSel] || DATOS_PERIODO["Octubre 2026"];

        seccionEficiencia.querySelectorAll(".fila-barra").forEach((barraFila) => {
            const codigo = barraFila.querySelector("span")?.textContent.trim() || "";
            const info = datosPeriodo.proyectos[codigo];
            if (info) {
                const anchoPct = Math.min(100, Math.round((info.reales / 500) * 100));
                const divBarra = barraFila.querySelector(".barra");
                const spanHoras = barraFila.querySelectorAll("span")[1];
                if (divBarra) divBarra.style.width = `${anchoPct}%`;
                if (spanHoras) spanHoras.textContent = `${info.reales} h`;
            }

            const visible = proyectoSel === "Todos los proyectos" || codigo === proyectoSel;
            barraFila.classList.toggle("oculto", !visible);
        });

        seccionEficiencia.querySelectorAll("tbody tr").forEach((fila) => {
            const celdas = fila.querySelectorAll("td");
            const codigo = celdas[0]?.textContent.split(" ")[0].trim() || "";
            const info = datosPeriodo.proyectos[codigo];

            if (info && celdas.length >= 4) {
                const porcentajeUso = Math.round((info.reales / info.pres) * 100);
                celdas[1].textContent = String(info.pres);
                celdas[2].textContent = String(info.reales);
                celdas[3].textContent = porcentajeUso > 100
                    ? `⚠ ${porcentajeUso} % (excedido)`
                    : `${porcentajeUso} %`;
            }

            const visible = proyectoSel === "Todos los proyectos" || codigo === proyectoSel;
            fila.classList.toggle("oculto", !visible);
        });

        const tarjetas = document.querySelectorAll(".metricas .metrica");
        datosPeriodo.indicadores.forEach((ind, idx) => {
            const tarjeta = tarjetas[idx];
            if (!tarjeta) return;
            const spanValor = tarjeta.querySelector(".valor");
            const pApoyo = tarjeta.querySelector(".apoyo");
            if (spanValor) spanValor.textContent = ind.valor;
            if (pApoyo) pApoyo.textContent = ind.apoyo;
        });

        window.RikimakaUI?.mostrarMensaje(
            formFiltros.parentElement,
            "mensaje-estadisticas",
            `Mostrando estadísticas de ${periodoSel} (${proyectoSel}).`,
            "exito"
        );
    }
}
