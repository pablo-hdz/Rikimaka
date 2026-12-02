document.addEventListener("DOMContentLoaded", () => {
    inicializarAutenticacion();
});

function inicializarAutenticacion() {
    const formularioAcceso = document.querySelector(".formulario-acceso");
    if (!formularioAcceso) return;

    const inputCorreo = document.querySelector("#correo");
    const inputClave = document.querySelector("#clave");
    const selectRol = document.querySelector("#rol");

    const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const REGEX_CEDULA = /^\d-\d{4}-\d{4}$/;

    formularioAcceso.addEventListener("submit", (evento) => {
        evento.preventDefault();
        validarYProcesarLogin();
    });

    [inputCorreo, inputClave].forEach((campo) => {
        campo?.addEventListener("input", () => {
            window.RikimakaUI?.ocultarMensaje("mensaje-login");
        });
    });

    const enlacesDemo = document.querySelectorAll(".ingreso-opciones a");
    enlacesDemo.forEach((enlace) => {
        enlace.addEventListener("click", () => {
            const esAdmin = enlace.getAttribute("href")?.includes("administrador");
            localStorage.setItem("rikimaka_usuario", esAdmin ? "María Fernanda Ruiz" : "Camila Torres");
            localStorage.setItem("rikimaka_rol", esAdmin ? "admin" : "colaborador");
        });
    });

    function validarYProcesarLogin() {
        const correo = inputCorreo ? inputCorreo.value.trim() : "";
        const clave = inputClave ? inputClave.value.trim() : "";

        if (correo === "" || clave === "") {
            window.RikimakaUI?.mostrarMensaje(
                formularioAcceso,
                "mensaje-login",
                "Por favor, completa tu correo o identificación y tu contraseña.",
                "error"
            );
            if (correo === "") inputCorreo?.focus();
            else inputClave?.focus();
            return;
        }

        if (!REGEX_CORREO.test(correo) && !REGEX_CEDULA.test(correo)) {
            window.RikimakaUI?.mostrarMensaje(
                formularioAcceso,
                "mensaje-login",
                "Formato no válido. Usa un correo (nombre@rikimaka.com) o cédula (1-2345-6789).",
                "error"
            );
            inputCorreo?.focus();
            return;
        }

        if (clave.length < 6) {
            window.RikimakaUI?.mostrarMensaje(
                formularioAcceso,
                "mensaje-login",
                "La contraseña debe tener al menos 6 caracteres.",
                "error"
            );
            inputClave?.focus();
            return;
        }

        const rolSeleccionado = selectRol ? selectRol.value : "auto";
        const correoLower = correo.toLowerCase();
        const esAdmin =
            rolSeleccionado === "admin" ||
            (rolSeleccionado === "auto" &&
                (correoLower.includes("admin") || correoLower.includes("maria") || correoLower.includes("talento")));

        const nombreUsuario = esAdmin ? "María Fernanda Ruiz" : "Camila Torres";
        const rolFinal = esAdmin ? "admin" : "colaborador";
        const destino = esAdmin ? "administrador.html" : "colaborador.html";

        localStorage.setItem("rikimaka_usuario", nombreUsuario);
        localStorage.setItem("rikimaka_rol", rolFinal);

        window.RikimakaUI?.mostrarMensaje(
            formularioAcceso,
            "mensaje-login",
            `Credenciales válidas (${rolFinal === "admin" ? "Talento humano" : "Colaborador"}). Ingresando al sistema...`,
            "exito"
        );

        setTimeout(() => {
            window.location.href = destino;
        }, 500);
    }
}
