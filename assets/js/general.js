const FERIADOS_BASE_2026 = [
    { id: "base-1", fecha: "2026-01-01", descripcion: "Año Nuevo" },
    { id: "base-2", fecha: "2026-04-11", descripcion: "Día de Juan Santamaría" },
    { id: "base-3", fecha: "2026-07-25", descripcion: "Anexión del Partido de Nicoya" },
    { id: "base-4", fecha: "2026-09-15", descripcion: "Día de la Independencia" },
    { id: "base-5", fecha: "2026-10-12", descripcion: "Día de las Culturas" },
    { id: "base-6", fecha: "2026-12-01", descripcion: "Día de la Abolición del Ejército" },
    { id: "base-7", fecha: "2026-12-25", descripcion: "Navidad" }
];

const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES_LARGOS = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];
const MESES_CORTOS = [
    "ene.", "feb.", "mar.", "abr.", "may.", "jun.",
    "jul.", "ago.", "sep.", "oct.", "nov.", "dic."
];

window.RikimakaUI = {
    mostrarMensaje(contenedor, idMensaje, texto, tipo = "error") {
        if (!contenedor) return null;

        let elemento = document.getElementById(idMensaje);
        if (!elemento) {
            elemento = document.createElement("p");
            elemento.id = idMensaje;
            elemento.className = "mensaje";
            contenedor.prepend(elemento);
        }

        const esExito = tipo === "exito";
        elemento.setAttribute("role", esExito ? "status" : "alert");
        elemento.textContent = texto;
        elemento.classList.add("mensaje-visible");
        elemento.classList.toggle("mensaje-exito", esExito);
        elemento.classList.toggle("mensaje-error", !esExito);
        return elemento;
    },

    ocultarMensaje(idMensaje) {
        const elemento = document.getElementById(idMensaje);
        if (elemento) {
            elemento.classList.remove("mensaje-visible", "mensaje-exito", "mensaje-error");
            elemento.textContent = "";
        }
    },

    formatearFechaLarga(isoDate) {
        if (!isoDate) return "";
        const fecha = new Date(`${isoDate}T00:00:00`);
        if (Number.isNaN(fecha.getTime())) return isoDate;
        return `${DIAS_SEMANA[fecha.getDay()]} ${fecha.getDate()} de ${MESES_LARGOS[fecha.getMonth()]} de ${fecha.getFullYear()}`;
    },

    formatearFechaCorta(isoDate) {
        if (!isoDate) return "";
        const fecha = new Date(`${isoDate}T00:00:00`);
        if (Number.isNaN(fecha.getTime())) return isoDate;
        return `${fecha.getDate()} ${MESES_CORTOS[fecha.getMonth()]} ${fecha.getFullYear()}`;
    },

    obtenerFeriados() {
        const guardados = JSON.parse(localStorage.getItem("rikimaka_feriados") || "[]");
        const eliminadosBase = JSON.parse(localStorage.getItem("rikimaka_feriados_eliminados") || "[]");
        const baseActivos = FERIADOS_BASE_2026.filter((f) => !eliminadosBase.includes(f.fecha));
        return [...baseActivos, ...guardados];
    },

    obtenerFeriadosBase() {
        return FERIADOS_BASE_2026;
    }
};

document.addEventListener("DOMContentLoaded", () => {
    inicializarGeneral();
});

function inicializarGeneral() {
    const casillasMenu = document.querySelectorAll("#menu-colaborador, #menu-administrador");
    casillasMenu.forEach((casilla) => {
        const botonMenu = document.querySelector(`label[for="${casilla.id}"]`);
        if (botonMenu) {
            botonMenu.setAttribute("aria-expanded", String(casilla.checked));
        }
        casilla.addEventListener("change", () => {
            if (botonMenu) {
                botonMenu.setAttribute("aria-expanded", String(casilla.checked));
            }
        });
    });

    const casillaVideo = document.querySelector("#detener-video");
    const contenedorVideos = document.querySelector(".inicio-videos");
    if (casillaVideo && contenedorVideos) {
        casillaVideo.addEventListener("change", () => {
            contenedorVideos.querySelectorAll("video").forEach((video) => {
                if (casillaVideo.checked) {
                    video.pause();
                } else {
                    video.play().catch(() => {});
                }
            });
        });
    }

    const enlacesSalir = document.querySelectorAll("a[href='login.html']");
    enlacesSalir.forEach((enlace) => {
        enlace.addEventListener("click", () => {
            localStorage.removeItem("rikimaka_usuario");
            localStorage.removeItem("rikimaka_rol");
        });
    });
}
