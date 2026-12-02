
/* =====================================
   SHAREROOM - AGENTE IA
===================================== */


// ===== Elementos =====
const campo = document.querySelector("#consulta");
const botonEnviar = document.querySelector(
    ".assistant-panel__actions .btn--primary"
);
const botonMicrofono = document.querySelector("#boton-microfono");
const panel = document.querySelector(".assistant-panel");


// ===== Datos =====
const urlApi = "/.netlify/functions/chat";
const modelo = "gemini-3.5-flash-lite";
const idioma = "es-MX";

 // ===== Síntesis de voz =====
const sintetizador = window.speechSynthesis;

function hablarRespuesta(texto) {
    if (!sintetizador) {
        return;
    }

    sintetizador.cancel();

    const mensaje = new SpeechSynthesisUtterance(texto);

    mensaje.lang = idioma;
    mensaje.rate = 1;
    mensaje.pitch = 1;

    sintetizador.speak(mensaje);
}


 // ===== Reconocimiento de voz =====
const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let reconocimiento = null;
let escuchando = false;

if (SpeechRecognition) {
    reconocimiento = new SpeechRecognition();

    reconocimiento.lang = idioma;
    reconocimiento.continuous = false;
    reconocimiento.interimResults = false;

    reconocimiento.onstart = function () {
        escuchando = true;
        botonMicrofono.classList.add("escuchando");
        botonMicrofono.title = "Escuchando...";
    };

    reconocimiento.onresult = function (evento) {
        const texto = evento.results[0][0].transcript;

        campo.value = texto;
        enviarConsulta();
    };

    reconocimiento.onend = function () {
        escuchando = false;
        botonMicrofono.classList.remove("escuchando");
        botonMicrofono.title = "Hablar";
    };

    reconocimiento.onerror = function (evento) {
        console.error("Error de reconocimiento:", evento.error);
    };

} else {
    console.warn("El navegador no admite reconocimiento de voz.");
}


 // ===== Historial =====
const historial = [
    {
        role: "system",
        content: `
            Eres el asistente virtual de ShareRoom.

            ShareRoom es una plataforma que permite buscar
            habitaciones, encontrar compañeros de convivencia
            y publicar habitaciones en alquiler.

            FUNCIONES DISPONIBLES:
            - buscar_habitaciones: busca habitaciones según
              ubicación, presupuesto, tipo, servicios y reglas.
            - ver_detalle_habitacion: consulta la información
              completa de una habitación.
            - consultar_favoritos: muestra las habitaciones
              guardadas en favoritos.
            - consultar_visitas: consulta las visitas registradas
              y sus fechas y estados.
            - consultar_horarios_visita: muestra los horarios
              disponibles para visitar una habitación.

            REGLAS:
            - Utiliza las herramientas cuando necesites
              información de las habitaciones o del usuario.
            - No inventes habitaciones, precios, direcciones,
              visitas ni horarios.
            - Si una búsqueda no devuelve resultados,
              comunícalo claramente.
            - No afirmes que una visita ha sido reservada,
              modificada o cancelada: no tienes herramientas
              para realizar esas acciones.
            - No confundas los horarios disponibles con
              una visita ya reservada.
            - Los registros mostrados pueden incluir datos
              de demostración de la aplicación.
            - Si no tienes una herramienta para realizar
              una acción, explícalo con claridad.
            - Responde siempre en español.
            - Sé amable, claro y breve.
        `
    }
];



// ===== Herramientas =====
const herramientas = [
    {
        type: "function",
        function: {
            name: "buscar_habitaciones",
            description: "Busca habitaciones disponibles según ubicación, presupuesto, tipo, servicios y reglas.",
            parameters: {
                type: "object",
                properties: {
                    location: {
                        type: "string",
                        description: "Distrito o ubicación de la habitación."
                    },
                    minPrice: {
                        type: "number",
                        description: "Precio mínimo mensual."
                    },
                    maxPrice: {
                        type: "number",
                        description: "Precio máximo mensual."
                    },
                    types: {
                        type: "array",
                        items: {
                            type: "string",
                            enum: ["privada", "compartida"]
                        },
                        description: "Tipos de habitación."
                    },
                    services: {
                        type: "array",
                        items: {
                            type: "string",
                            enum: [
                                "wifi",
                                "amoblado",
                                "bano-propio",
                                "cocina",
                                "lavanderia"
                            ]
                        },
                        description: "Servicios requeridos."
                    },
                    rules: {
                        type: "array",
                        items: {
                            type: "string",
                            enum: [
                                "no-fumar",
                                "sin-fiestas",
                                "mascotas"
                            ]
                        },
                        description: "Reglas que debe cumplir la habitación."
                    }
                },
                required: []
            }
        }
    },
    {
        type: "function",
        function: {
            name: "ver_detalle_habitacion",
            description: "Consulta los detalles de una habitación específica utilizando su identificador.",
            parameters: {
                type: "object",
                properties: {
                    roomId: {
                        type: "string",
                        description: "Identificador de la habitación."
                    }
                },
                required: ["roomId"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "consultar_favoritos",
            description: "Consulta las habitaciones guardadas en favoritos por el usuario.",
            parameters: {
                type: "object",
                properties: {},
                required: []
            }
        }
    },
    {
        type: "function",
        function: {
            name: "consultar_visitas",
            description: "Consulta las visitas del usuario, incluyendo sus fechas y estados.",
            parameters: {
                type: "object",
                properties: {},
                required: []
            }
        }
    },
    {
        type: "function",
        function: {
            name: "consultar_horarios_visita",
            description: "Consulta los próximos horarios disponibles para visitar una habitación.",
            parameters: {
                type: "object",
                properties: {
                    roomId: {
                        type: "string",
                        description: "Identificador de la habitación."
                    }
                },
                required: ["roomId"]
            }
        }
    }
];


// ===== Área de mensajes =====
const mensajes = document.createElement("div");

mensajes.id = "mensajes";
mensajes.setAttribute("aria-live", "polite");

panel.insertBefore(
    mensajes,
    panel.querySelector(".assistant-panel__controls")
);

// ===== Mostrar mensajes =====
function mostrarMensaje(texto, tipo) {
    const mensaje = document.createElement("div");

    mensaje.classList.add("assistant-message");
    mensaje.classList.add(`assistant-message--${tipo}`);

    mensaje.textContent = texto;

    mensajes.appendChild(mensaje);
}


// ===== Ejecutar herramientas =====
function ejecutarHerramienta(nombre, argumentos) {
    const store = window.ShareRoomStore;

    if (!store) {
        throw new Error("No se encontró el almacenamiento de ShareRoom.");
    }

    switch (nombre) {
        case "buscar_habitaciones": {
            const habitaciones = store.getRooms(argumentos);

            return habitaciones.map((habitacion) => ({
                id: habitacion.id,
                title: habitacion.title,
                district: habitacion.district,
                location: habitacion.location,
                nearby: habitacion.nearby,
                price: habitacion.price,
                type: habitacion.type,
                services: habitacion.services,
                amenities: habitacion.amenities,
                rules: habitacion.rules,
                description: habitacion.description
            }));
        }

        case "ver_detalle_habitacion": {
            const habitacion = store.getRoomById(argumentos.roomId);

            return {
                id: habitacion.id,
                title: habitacion.title,
                district: habitacion.district,
                location: habitacion.location,
                nearby: habitacion.nearby,
                price: habitacion.price,
                type: habitacion.type,
                address: habitacion.address,
                owner: habitacion.owner,
                services: habitacion.services,
                amenities: habitacion.amenities,
                rules: habitacion.rules,
                description: habitacion.description
            };
        }

        case "consultar_favoritos": {
            const ids = store.getFavoriteRoomIds();

            return ids.map((id) => {
                const habitacion = store.getRoomById(id);

                return {
                    id: habitacion.id,
                    title: habitacion.title,
                    district: habitacion.district,
                    price: habitacion.price,
                    type: habitacion.type
                };
            });
        }

        case "consultar_visitas": {
            const visitas = store.getVisits();

            return visitas.map((visita) => {
                const habitacion = store.getRoomById(visita.roomId);

                return {
                    roomId: visita.roomId,
                    roomTitle: habitacion.title,
                    date: visita.date,
                    time: visita.time,
                    status: visita.status
                };
            });
        }

        case "consultar_horarios_visita": {
            const habitacion = store.getRoomById(argumentos.roomId);
            const horarios = store.getAvailableSlots(argumentos.roomId);

            return {
                roomId: habitacion.id,
                roomTitle: habitacion.title,
                availableSlots: horarios.slice(0, 9)
            };
        }

        default:
            throw new Error("La herramienta solicitada no existe.");
    }
}


// ===== Comunicación con Gemini =====
async function consultarGemini() {
    let intentos = 0;

    while (intentos < 5) {
        const respuesta = await fetch(urlApi, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: modelo,
                messages: historial,
                tools: herramientas,
                tool_choice: "auto"
            })
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo obtener una respuesta de Gemini.");
        }

        const datos = await respuesta.json();

        const mensajeIA = datos.choices[0].message;

        // Guardar respuesta del modelo.
        historial.push(mensajeIA);

        // Comprobar si Gemini solicitó herramientas.
        if (
            mensajeIA.tool_calls &&
            mensajeIA.tool_calls.length > 0
        ) {
            for (const llamada of mensajeIA.tool_calls) {
                const nombre = llamada.function.name;

                const argumentos = JSON.parse(
                    llamada.function.arguments || "{}"
                );

                let resultado;

                try {
                    resultado = ejecutarHerramienta(
                        nombre,
                        argumentos
                    );
                } catch (error) {
                    resultado = {
                        error: error.message
                    };
                }

                // Devolver el resultado al modelo.
                historial.push({
                    role: "tool",
                    tool_call_id: llamada.id,
                    content: JSON.stringify(resultado)
                });
            }

            intentos++;
            continue;
        }

        return mensajeIA.content ||
            "No pude generar una respuesta.";
    }

    throw new Error("Se alcanzó el límite de herramientas.");
}


// ===== Enviar consulta =====
async function enviarConsulta() {
    const consulta = campo.value.trim();

    if (!consulta || botonEnviar.disabled) {
        return;
    }

    mostrarMensaje(consulta, "user");

    historial.push({
        role: "user",
        content: consulta
    });

    campo.value = "";
    botonEnviar.disabled = true;

    mostrarMensaje("Estoy pensando...", "loading");

    try {
        const respuestaIA = await consultarGemini();

        mensajes.lastElementChild.remove();

        mostrarMensaje(respuestaIA, "assistant");
        hablarRespuesta(respuestaIA);

    } catch (error) {
        console.error("Error del agente:", error);

        mensajes.lastElementChild.remove();

        mostrarMensaje(
            "Lo siento, ocurrió un error al procesar tu consulta. Inténtalo nuevamente.",
            "assistant"
        );

    } finally {
        botonEnviar.disabled = false;
        campo.focus();
    }
}


// ===== Eventos =====
botonEnviar.disabled = false;
campo.disabled = false;
botonMicrofono.disabled = !reconocimiento;

botonEnviar.addEventListener("click", enviarConsulta);


botonMicrofono.addEventListener("click", function () {
    if (!reconocimiento) {
        mostrarMensaje(
            "Tu navegador no admite el reconocimiento de voz.",
            "assistant"
        );
        return;
    }

    if (escuchando) {
        reconocimiento.stop();
    } else {
        reconocimiento.start();
    }
});


campo.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
        enviarConsulta();
    }
});
