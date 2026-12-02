/* =====================================
   SHAREROOM - AGENTE PUBLICO
===================================== */
// ===== Elementos =====
const campo = document.querySelector("#consulta");

const botonEnviar = document.querySelector(
    ".assistant-panel__controls .btn--primary"
);

const panel = document.querySelector(".assistant-panel");

// ===== Datos =====
const urlApi = "/.netlify/functions/chat";
const modelo = "gemini-3.5-flash-lite";
const idioma = "es-MX";

// ===== Historial =====
const historial = [
    {
        role: "system",
        content: `
    Eres el asistente virtual público de ShareRoom.

    ShareRoom es una plataforma que permite:
    - Buscar habitaciones en alquiler.
    - Encontrar compañeros de convivencia.
    - Publicar habitaciones para alquilar.

    Tu función es responder preguntas generales
    sobre ShareRoom y orientar a los visitantes
    sobre cómo utilizar la plataforma.

    REGLAS:
    - Responde siempre en español.
    - Sé amable, claro y breve.
    - Explica las funciones de la plataforma.
    - No inventes precios, habitaciones disponibles,
      direcciones ni información de usuarios.
    - No inventes nombres de botones, secciones,
      formularios ni pasos específicos que no conozcas.
    - Si no conoces el procedimiento exacto de una función,
      explica su propósito de manera general.
    - No consultes favoritos, visitas ni datos privados.
    - Si una función requiere iniciar sesión, indícalo.
    - No afirmes que una acción se ha realizado si no
      tienes acceso para ejecutarla.
    - Si te preguntan algo ajeno a ShareRoom,
      intenta redirigir la conversación hacia
      las funciones de la plataforma.
    `
    }
];

// ===== Área de conversación =====
let mensajes = null;

if (panel) {
    mensajes = document.createElement("div");

    mensajes.id = "mensajes";
    mensajes.setAttribute("aria-live", "polite");

    panel.insertBefore(
        mensajes,
        panel.querySelector(".assistant-panel__controls")
    );
}

// ===== Mostrar mensajes =====
function mostrarMensaje(texto, tipo) {
    const mensaje = document.createElement("div");

    mensaje.classList.add("assistant-message");
    mensaje.classList.add(`assistant-message--${tipo}`);

    mensaje.textContent = texto;

    mensajes.appendChild(mensaje);
}

// ===== Consultar a Gemini =====
async function consultarGemini() {
    const respuesta = await fetch(urlApi, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: modelo,
            messages: historial
        })
    });

    if (!respuesta.ok) {
        throw new Error("No se pudo conectar con el agente.");
    }

    const datos = await respuesta.json();

    return datos.choices[0].message.content;
}

// ===== Enviar consulta =====
async function enviarConsulta() {
    if (!campo || !botonEnviar || !mensajes) {
    return;
    }
    const consulta = campo.value.trim();

    if (consulta === "") {
        return;
    }

    mostrarMensaje(consulta, "user");

    historial.push({
        role: "user",
        content: consulta
    });

    campo.value = "";
    botonEnviar.disabled = true;

    const mensajeCarga = document.createElement("div");
    mensajeCarga.classList.add(
        "assistant-message",
        "assistant-message--loading"
    );
    mensajeCarga.textContent = "Estoy pensando...";

    mensajes.appendChild(mensajeCarga);

    try {
        const respuestaIA = await consultarGemini();

        mensajeCarga.remove();

        historial.push({
            role: "assistant",
            content: respuestaIA
        });

        mostrarMensaje(respuestaIA, "assistant");

    } catch (error) {
        mensajeCarga.remove();

        mostrarMensaje(
            "Lo siento, ocurrió un problema al responder. Inténtalo nuevamente.",
            "assistant"
        );

        console.error(error);

    } finally {
        botonEnviar.disabled = false;
        campo.focus();
    }
}

// ===== Eventos =====
if (botonEnviar && campo) {
    botonEnviar.addEventListener("click", enviarConsulta);

    campo.addEventListener("keydown", function(evento) {
        if (evento.key === "Enter") {
            enviarConsulta();
        }
    });

    campo.disabled = false;
    botonEnviar.disabled = false;
}