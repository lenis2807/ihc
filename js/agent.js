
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
const clavesEventos = {
    eventos: "upc_lista_eventos",
    compras: "upc_compras",
    sesion: "upc_sesion_actual"
};
const CLAVE_PUBLICACIONES_HABITACION = "shareroom_lista_publicaciones";
let accionPendiente = null;
let enlacePublicacionCreada = null;

function normalizarTexto(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function fechaLocal() {
    const hoy = new Date();
    const year = hoy.getFullYear();
    const month = String(hoy.getMonth() + 1).padStart(2, "0");
    const day = String(hoy.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function fechaEnDias(dias) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, "0");
    const day = String(fecha.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function datosDemoEventos() {
    return [
        {
            id: "EVT-DEMO-001",
            titulo: "Taller de innovación y emprendimiento (demo)",
            fecha: fechaEnDias(7),
            hora: "17:00",
            campus: "Monterrico",
            ambiente: "Auditorio principal",
            precio: 25,
            capacidad: 80,
            entradasVendidas: 18,
            organizador: "Usuario demo",
            organizadorId: "demo-upc-user",
            intereses: ["innovación", "emprendimiento", "negocios"],
            cupones: [{ codigo: "UPC10", descuentoPorcentaje: 10 }],
            datosDemo: true
        },
        {
            id: "EVT-DEMO-002",
            titulo: "Encuentro de tecnología y creatividad (demo)",
            fecha: fechaEnDias(12),
            hora: "15:30",
            campus: "San Miguel",
            ambiente: "Pabellón de actividades",
            precio: 10,
            capacidad: 120,
            entradasVendidas: 94,
            organizador: "Usuario demo",
            organizadorId: "demo-upc-user",
            intereses: ["tecnología", "creatividad", "innovación"],
            cupones: [{ codigo: "TECNO5", descuentoPorcentaje: 5 }],
            datosDemo: true
        },
        {
            id: "EVT-DEMO-003",
            titulo: "Concierto universitario (demo)",
            fecha: fechaEnDias(18),
            hora: "19:00",
            campus: "Monterrico",
            ambiente: "Explanada",
            precio: 35,
            capacidad: 300,
            entradasVendidas: 210,
            organizador: "Usuario demo",
            organizadorId: "demo-upc-user",
            intereses: ["música", "cultura", "entretenimiento"],
            cupones: [{ codigo: "MUSICA10", descuentoPorcentaje: 10 }],
            datosDemo: true
        },
        {
            id: "EVT-DEMO-004",
            titulo: "Taller de sostenibilidad (demo)",
            fecha: fechaEnDias(24),
            hora: "11:00",
            campus: "Villa",
            ambiente: "Sala V-201",
            precio: 15,
            capacidad: 60,
            entradasVendidas: 8,
            organizador: "Usuario demo",
            organizadorId: "demo-upc-user",
            intereses: ["sostenibilidad", "medio ambiente", "bienestar"],
            cupones: [],
            datosDemo: true
        }
    ];
}

function asegurarDatosEventos() {
    const almacenamiento = window.localStorage;
    if (almacenamiento.getItem(clavesEventos.eventos) === null) {
        almacenamiento.setItem(
            clavesEventos.eventos,
            JSON.stringify(datosDemoEventos())
        );
    }
    if (almacenamiento.getItem(clavesEventos.compras) === null) {
        almacenamiento.setItem(clavesEventos.compras, JSON.stringify([]));
    }
    if (almacenamiento.getItem(clavesEventos.sesion) === null) {
        almacenamiento.setItem(
            clavesEventos.sesion,
            JSON.stringify({
                activa: true,
                usuario: { id: "demo-upc-user", nombre: "Usuario demo" },
                rol: "organizador"
            })
        );
    }
}

function leerDatosLocales(clave, tipoEsperado) {
    const contenido = window.localStorage.getItem(clave);
    if (contenido === null) {
        throw new Error(`No existe el almacenamiento ${clave}.`);
    }

    let datos;
    try {
        datos = JSON.parse(contenido);
    } catch {
        throw new Error(`El almacenamiento ${clave} contiene datos inválidos.`);
    }

    if (tipoEsperado === "array" && !Array.isArray(datos)) {
        throw new Error(`El almacenamiento ${clave} no tiene el formato esperado.`);
    }
    if (tipoEsperado === "object" && (!datos || Array.isArray(datos) || typeof datos !== "object")) {
        throw new Error(`El almacenamiento ${clave} no tiene el formato esperado.`);
    }
    return datos;
}

function obtenerSesionEvento() {
    const sesion = leerDatosLocales(clavesEventos.sesion, "object");
    const usuario = sesion.usuario;
    const rol = normalizarTexto(sesion.rol);
    if (sesion.activa !== true || !usuario || !usuario.id || !usuario.nombre) {
        throw new Error("Necesitas una sesión activa para realizar esta acción.");
    }
    if (!["participante", "organizador"].includes(rol)) {
        throw new Error("La sesión no tiene un rol válido.");
    }
    return { usuario, rol };
}

function leerEventos() {
    return leerDatosLocales(clavesEventos.eventos, "array");
}

function leerCompras() {
    return leerDatosLocales(clavesEventos.compras, "array");
}

function guardarEventos(eventos) {
    window.localStorage.setItem(clavesEventos.eventos, JSON.stringify(eventos));
}

function entradasDisponibles(evento) {
    const capacidad = Number(evento.capacidad);
    const vendidas = Number(evento.entradasVendidas || 0);
    if (!Number.isSafeInteger(capacidad) || capacidad < 0 ||
        !Number.isSafeInteger(vendidas) || vendidas < 0) {
        return 0;
    }
    return Math.max(0, capacidad - vendidas);
}

function eventoParaRespuesta(evento) {
    return {
        id: evento.id,
        titulo: evento.titulo,
        fecha: evento.fecha,
        hora: evento.hora,
        campus: evento.campus,
        ambiente: evento.ambiente,
        precio: Number(evento.precio),
        capacidad: Number(evento.capacidad),
        entradasVendidas: Number(evento.entradasVendidas || 0),
        entradasDisponibles: entradasDisponibles(evento),
        organizador: evento.organizador,
        intereses: evento.intereses || [],
        cupones: evento.cupones || [],
        datosDemo: Boolean(evento.datosDemo)
    };
}

function fechaValida(fecha) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fecha || ""))) return false;
    const valor = new Date(`${fecha}T00:00:00`);
    return !Number.isNaN(valor.getTime()) &&
        `${valor.getFullYear()}-${String(valor.getMonth() + 1).padStart(2, "0")}-${String(valor.getDate()).padStart(2, "0")}` === fecha;
}

function validarFechaRango(desde, hasta) {
    if (desde && !fechaValida(desde)) throw new Error("La fecha inicial no es válida.");
    if (hasta && !fechaValida(hasta)) throw new Error("La fecha final no es válida.");
    if (desde && hasta && desde > hasta) throw new Error("La fecha inicial no puede ser posterior a la final.");
}

function formatearPrecio(monto) {
    return `S/ ${new Intl.NumberFormat("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(monto)}`;
}

function listarEventos(filtros = {}) {
    const campus = normalizarTexto(filtros.campus);
    const termino = normalizarTexto(filtros.termino);
    const desde = filtros.fechaDesde || "";
    const hasta = filtros.fechaHasta || "";
    const tienePrecioMaximo = filtros.precioMaximo !== undefined &&
        filtros.precioMaximo !== null &&
        filtros.precioMaximo !== "";
    const precioMaximo = tienePrecioMaximo
        ? Number(filtros.precioMaximo)
        : Infinity;
    validarFechaRango(desde, hasta);
    if (!Number.isFinite(precioMaximo) && precioMaximo !== Infinity) {
        throw new Error("El precio máximo debe ser un número válido.");
    }
    if (precioMaximo < 0) throw new Error("El precio máximo no puede ser negativo.");

    return leerEventos()
        .filter((evento) =>
            fechaValida(evento.fecha) &&
            evento.fecha >= fechaLocal() &&
            Number.isFinite(Number(evento.precio)) &&
            Number(evento.precio) >= 0 &&
            entradasDisponibles(evento) > 0 &&
            (!campus || normalizarTexto(evento.campus).includes(campus)) &&
            (!termino || normalizarTexto(`${evento.titulo} ${evento.ambiente} ${(evento.intereses || []).join(" ")}`).includes(termino)) &&
            (!desde || evento.fecha >= desde) &&
            (!hasta || evento.fecha <= hasta) &&
            Number(evento.precio) <= precioMaximo
        );
}

function recomendarEventos(argumentos = {}) {
    const gustos = Array.isArray(argumentos.gustos)
        ? argumentos.gustos.map(normalizarTexto).filter(Boolean)
        : [];
    return listarEventos(argumentos)
        .map((evento) => {
            const intereses = (evento.intereses || []).map(normalizarTexto);
            const puntaje = gustos.reduce(
                (total, gusto) => total + Number(intereses.some((interes) =>
                    interes.includes(gusto) || gusto.includes(interes)
                )),
                0
            );
            return { evento, puntaje };
        })
        .sort((a, b) => b.puntaje - a.puntaje || a.evento.fecha.localeCompare(b.evento.fecha))
        .slice(0, 5)
        .map(({ evento }) => eventoParaRespuesta(evento));
}

function validarEventoNuevo(argumentos = {}) {
    const titulo = String(argumentos.titulo || "").trim();
    const fecha = String(argumentos.fecha || "").trim();
    const hora = String(argumentos.hora || "").trim();
    const campus = String(argumentos.campus || "").trim();
    const ambiente = String(argumentos.ambiente || "").trim();
    const capacidad = Number(argumentos.capacidad);
    const precio = Number(argumentos.precio);

    if (!titulo || titulo.length > 120) throw new Error("El título es obligatorio y no debe superar 120 caracteres.");
    if (!fechaValida(fecha) || fecha < fechaLocal()) throw new Error("La fecha del evento debe ser válida y futura.");
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new Error("La hora debe tener formato 24 horas, por ejemplo 18:30.");
    if (!campus || campus.length > 80) throw new Error("Indica un campus válido.");
    if (!ambiente || ambiente.length > 100) throw new Error("Indica el ambiente o lugar del evento.");
    if (!Number.isSafeInteger(capacidad) || capacidad < 1) throw new Error("La capacidad debe ser un entero mayor que cero.");
    if (!Number.isFinite(precio) || precio < 0) throw new Error("El precio debe ser un número igual o mayor que cero.");

    return { titulo, fecha, hora, campus, ambiente, capacidad, precio };
}

function idUnico(prefijo) {
    return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function generarCodigoCompra(compras) {
    const caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let codigo;
    do {
        const sufijo = Array.from({ length: 6 }, () =>
            caracteres[Math.floor(Math.random() * caracteres.length)]
        ).join("");
        codigo = `UPC-${sufijo}`;
    } while (compras.some((compra) => compra.codigo === codigo));
    return codigo;
}

function cotizarCompra(argumentos = {}) {
    const sesion = obtenerSesionEvento();
    const eventoId = String(argumentos.eventoId || "").trim();
    const cantidad = Number(argumentos.cantidad);
    if (!eventoId) throw new Error("Indica el identificador del evento.");
    if (!Number.isSafeInteger(cantidad) || cantidad < 1) throw new Error("La cantidad de entradas debe ser un entero mayor que cero.");

    const evento = leerEventos().find((item) => item.id === eventoId);
    if (!evento) throw new Error("No encontré ese evento.");
    if (!fechaValida(evento.fecha) || !Number.isFinite(Number(evento.precio)) || Number(evento.precio) < 0) {
        throw new Error("Los datos del evento no son válidos.");
    }
    if (evento.fecha < fechaLocal()) throw new Error("No se pueden comprar entradas para un evento pasado.");
    const disponibles = entradasDisponibles(evento);
    if (disponibles < cantidad) throw new Error(`Solo quedan ${disponibles} entradas disponibles.`);

    const codigoCupon = String(argumentos.cupon || "").trim().toUpperCase();
    let descuentoPorcentaje = 0;
    if (codigoCupon) {
        const cupon = (evento.cupones || []).find((item) =>
            String(item.codigo).toUpperCase() === codigoCupon
        );
        if (!cupon) throw new Error("El cupón no es válido para este evento.");
        descuentoPorcentaje = Number(cupon.descuentoPorcentaje);
        if (!Number.isFinite(descuentoPorcentaje) || descuentoPorcentaje < 0 || descuentoPorcentaje > 100) {
            throw new Error("El descuento del cupón no es válido.");
        }
    }

    const precioUnitario = Number(evento.precio);
    const subtotal = Math.round(precioUnitario * cantidad * 100) / 100;
    const descuento = Math.round(subtotal * descuentoPorcentaje) / 100;
    return {
        sesion,
        evento,
        eventoId,
        cantidad,
        codigoCupon,
        precioUnitario,
        subtotal,
        descuento,
        total: Math.round((subtotal - descuento) * 100) / 100
    };
}

function crearEvento(datos, sesion) {
    const organizador = sesion || obtenerSesionEvento();
    if (organizador.rol !== "organizador") {
        throw new Error("Solo un organizador puede crear eventos.");
    }
    const eventoValidado = validarEventoNuevo(datos);
    const eventos = leerEventos();
    const nuevoEvento = {
        ...eventoValidado,
        id: idUnico("EVT"),
        entradasVendidas: 0,
        organizador: organizador.usuario.nombre,
        organizadorId: String(organizador.usuario.id),
        intereses: [],
        cupones: [],
        datosDemo: true
    };
    eventos.push(nuevoEvento);
    guardarEventos(eventos);
    return nuevoEvento;
}

function prepararCompra(argumentos) {
    const cotizacion = cotizarCompra(argumentos);
    accionPendiente = {
        tipo: "compra",
        usuarioId: String(cotizacion.sesion.usuario.id),
        argumentos: {
            eventoId: cotizacion.eventoId,
            cantidad: cotizacion.cantidad,
            cupon: cotizacion.codigoCupon
        },
        total: cotizacion.total
    };
    const textoCupon = cotizacion.codigoCupon
        ? ` con el cupón ${cotizacion.codigoCupon}`
        : "";
    const mensaje = `La compra es simulada: ${cotizacion.cantidad} entrada(s) para "${cotizacion.evento.titulo}"${textoCupon} por un total de ${formatearPrecio(cotizacion.total)}. Di "confirmo la compra" para continuar o "cancelar" para detenerla.`;
    return {
        confirmacionRequerida: true,
        mensaje,
        evento: cotizacion.evento.titulo,
        cantidad: cotizacion.cantidad,
        subtotal: cotizacion.subtotal,
        descuento: cotizacion.descuento,
        total: cotizacion.total
    };
}

function prepararCreacionEvento(argumentos) {
    const sesion = obtenerSesionEvento();
    if (sesion.rol !== "organizador") {
        throw new Error("Solo un organizador puede crear eventos.");
    }
    const evento = validarEventoNuevo(argumentos);
    accionPendiente = {
        tipo: "crear_evento",
        usuarioId: String(sesion.usuario.id),
        evento
    };
    const mensaje = `Voy a crear "${evento.titulo}" el ${evento.fecha} a las ${evento.hora}, en ${evento.campus} (${evento.ambiente}), con capacidad para ${evento.capacidad} personas y precio de ${formatearPrecio(evento.precio)}. Di "confirmo el evento" para guardarlo o "cancelar" para detenerlo.`;
    return { confirmacionRequerida: true, mensaje, evento };
}

function obtenerSesionShareRoom() {
    let sesion;
    try {
        sesion = JSON.parse(sessionStorage.getItem("shareroom_sesion") || "null");
    } catch {
        throw new Error("La sesión de ShareRoom no tiene un formato válido.");
    }
    if (!sesion || typeof sesion.correo !== "string" || !sesion.correo.trim()) {
        throw new Error("Inicia sesión para publicar una habitación.");
    }
    return {
        correo: sesion.correo.trim().toLowerCase(),
        nombre: String(sesion.nombre || "Anfitrión").trim()
    };
}

function validarPublicacionHabitacion(argumentos = {}) {
    const campos = {
        titulo: String(argumentos.titulo || "").trim(),
        distrito: String(argumentos.distrito || "").trim(),
        universidad: String(argumentos.universidad || "").trim(),
        direccion: String(argumentos.direccion || "").trim(),
        descripcion: String(argumentos.descripcion || "").trim()
    };
    const requeridos = {
        titulo: "título",
        distrito: "distrito",
        universidad: "universidad cercana",
        direccion: "dirección",
        descripcion: "descripción"
    };
    const faltantes = Object.entries(requeridos)
        .filter(([campo]) => !campos[campo])
        .map(([, etiqueta]) => etiqueta);
    if (faltantes.length) {
        throw new Error(`Para publicar faltan: ${faltantes.join(", ")}.`);
    }
    if (campos.titulo.length < 8 || campos.titulo.length > 120) {
        throw new Error("El título debe tener entre 8 y 120 caracteres.");
    }
    if (campos.distrito.length > 80 || campos.universidad.length > 100 ||
        campos.direccion.length > 200 || campos.descripcion.length < 20 ||
        campos.descripcion.length > 1000) {
        throw new Error("Revisa la longitud del distrito, universidad, dirección o descripción.");
    }

    const tipoTexto = normalizarTexto(argumentos.tipo);
    const tipo = tipoTexto.includes("mini")
        ? "Minidepartamento"
        : tipoTexto.includes("compart")
            ? "Compartida"
            : tipoTexto.includes("priv") || tipoTexto.includes("individual")
                ? "Privada"
                : "";
    if (!tipo) {
        throw new Error("Indica si la habitación es privada, compartida o un minidepartamento.");
    }
    const precio = Number(argumentos.precio);
    if (!Number.isFinite(precio) || precio <= 0) {
        throw new Error("El precio mensual debe ser un número mayor que cero.");
    }

    const serviciosPermitidos = ["WiFi", "Agua", "Luz", "Amoblado", "Cocina", "Lavandería"];
    const reglasPermitidas = ["No fumar", "Sin fiestas", "Mascotas", "Visitas", "Silencio nocturno"];
    const validarLista = (lista, permitidos, nombre) => {
        if (lista === undefined) return [];
        if (!Array.isArray(lista) || lista.some((item) => !permitidos.includes(item))) {
            throw new Error(`La lista de ${nombre} contiene una opción no válida.`);
        }
        return [...new Set(lista)];
    };

    return {
        ...campos,
        precio,
        tipo,
        servicios: validarLista(argumentos.servicios, serviciosPermitidos, "servicios"),
        reglas: validarLista(argumentos.reglas, reglasPermitidas, "reglas")
    };
}

function prepararPublicacionHabitacion(argumentos) {
    const sesion = obtenerSesionShareRoom();
    const publicacion = validarPublicacionHabitacion(argumentos);
    accionPendiente = {
        tipo: "crear_publicacion_habitacion",
        usuarioCorreo: sesion.correo,
        publicacion
    };
    return {
        confirmacionRequerida: true,
        mensaje: `Voy a publicar "${publicacion.titulo}" en ${publicacion.distrito}, cerca de ${publicacion.universidad}, por ${formatearPrecio(publicacion.precio)} al mes. La publicación se guardará en este navegador. Di "confirmo la publicación" para guardarla o "cancelar" para detenerla.`
    };
}

function formatearHorarioVisita(dateTime) {
    const [fecha, hora] = dateTime.split("T");
    const [year, month, day] = fecha.split("-").map(Number);
    const fechaLegible = new Date(year, month - 1, day).toLocaleDateString("es-PE", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    return `${fechaLegible} a las ${hora}`;
}

function prepararReservaVisita(argumentos = {}) {
    const sesion = obtenerSesionShareRoom();
    const store = window.ShareRoomStore;
    if (!store) throw new Error("No se encontró el almacenamiento de ShareRoom.");

    const roomId = String(argumentos.roomId || "").trim();
    const dateTime = String(argumentos.dateTime || "").trim();
    if (!roomId || !dateTime) {
        throw new Error("Indica la habitación y uno de sus horarios disponibles.");
    }

    const room = store.getRoomById(roomId);
    if (!store.getAvailableSlots(roomId).includes(dateTime)) {
        throw new Error("Ese horario ya no está disponible. Consulta los horarios y elige otro.");
    }

    accionPendiente = {
        tipo: "reservar_visita_habitacion",
        usuarioCorreo: sesion.correo,
        roomId,
        dateTime
    };
    return {
        confirmacionRequerida: true,
        mensaje: `Voy a reservar una visita para "${room.title}" el ${formatearHorarioVisita(dateTime)}. La reserva se guardará solo en este navegador. Di "confirmo la visita" para continuar o "cancelar" para detenerla.`
    };
}

function leerPublicacionesHabitacion() {
    const contenido = localStorage.getItem(CLAVE_PUBLICACIONES_HABITACION);
    if (contenido === null) return [];
    let publicaciones;
    try {
        publicaciones = JSON.parse(contenido);
    } catch {
        throw new Error("El almacenamiento de publicaciones contiene datos inválidos.");
    }
    if (!Array.isArray(publicaciones)) {
        throw new Error("El almacenamiento de publicaciones no tiene un formato válido.");
    }
    return publicaciones;
}

function crearPublicacionHabitacion(datos, correo, nombre) {
    const publicaciones = leerPublicacionesHabitacion();
    const ids = publicaciones.map((item) => Number(item.id)).filter(Number.isSafeInteger);
    const publicacion = {
        ...datos,
        id: Math.max(0, ...ids) + 1,
        estado: "publicado",
        vistas: 0,
        imagen: "../../img/rooms/room-01.png",
        publicadaPorUsuario: true,
        publicadaPor: correo,
        propietario: nombre,
        creadaPorAgente: true,
        creada: new Date().toISOString()
    };
    try {
        localStorage.setItem(
            CLAVE_PUBLICACIONES_HABITACION,
            JSON.stringify([...publicaciones, publicacion])
        );
        if (typeof window.SHAREROOM_REFRESH_LOCAL_ROOMS === "function") {
            window.SHAREROOM_REFRESH_LOCAL_ROOMS();
        }
    } catch (error) {
        throw new Error(`No se pudo guardar la publicación: ${error.message}`);
    }
    return publicacion;
}

function completarCompra(pendiente) {
    const cotizacion = cotizarCompra(pendiente.argumentos);
    if (String(cotizacion.sesion.usuario.id) !== pendiente.usuarioId) {
        throw new Error("La sesión cambió. Vuelve a solicitar la compra.");
    }
    if (cotizacion.total !== pendiente.total) {
        accionPendiente = { ...pendiente, total: cotizacion.total };
        return `El precio o descuento cambió. El nuevo total es ${formatearPrecio(cotizacion.total)}. Di "confirmo la compra" para aceptar este total o "cancelar".`;
    }

    const eventos = leerEventos();
    const indiceEvento = eventos.findIndex((evento) => evento.id === pendiente.argumentos.eventoId);
    if (indiceEvento < 0 || entradasDisponibles(eventos[indiceEvento]) < pendiente.argumentos.cantidad) {
        throw new Error("Ya no hay suficientes entradas disponibles para completar la compra.");
    }
    const compras = leerCompras();
    const codigo = generarCodigoCompra(compras);

    const compra = {
        codigo,
        eventoId: cotizacion.eventoId,
        evento: cotizacion.evento.titulo,
        usuarioId: String(cotizacion.sesion.usuario.id),
        usuario: cotizacion.sesion.usuario.nombre,
        cantidad: cotizacion.cantidad,
        precio: cotizacion.precioUnitario,
        subtotal: cotizacion.subtotal,
        descuento: cotizacion.descuento,
        cupon: cotizacion.codigoCupon || null,
        total: cotizacion.total,
        estado: "pagado (simulado)",
        fechaCompra: new Date().toISOString(),
        fechaEvento: cotizacion.evento.fecha
    };

    eventos[indiceEvento].entradasVendidas =
        Number(eventos[indiceEvento].entradasVendidas || 0) + cotizacion.cantidad;
    guardarEventos(eventos);
    window.localStorage.setItem(clavesEventos.compras, JSON.stringify([...compras, compra]));
    accionPendiente = null;
    return `Compra simulada confirmada. Código ${codigo}; ${cotizacion.cantidad} entrada(s) para "${compra.evento}". Total: ${formatearPrecio(compra.total)}.`;
}

function ejecutarAccionPendiente(respuesta) {
    if (!accionPendiente) return null;
    const texto = normalizarTexto(respuesta).replace(/[.!¡¿?,]/g, " ").replace(/\s+/g, " ").trim();
    const confirma = /^(si|confirmo|acepto|adelante|claro)(\s+(confirmo|confirmar|la|el|compra|evento|publicacion|habitacion|visita|reserva|reservacion|horario|por|favor))*$/.test(texto);
    const cancela = /^(no|cancelar|cancela|detener|olvidalo)(\s+(cancelar|cancela|la|el|compra|evento|publicacion|habitacion|visita|reserva|reservacion|horario|por|favor))*$/.test(texto);

    if (cancela) {
        const tipo = accionPendiente.tipo;
        accionPendiente = null;
        if (tipo === "compra") return "Cancelé la compra simulada. No se guardó ningún pago.";
        if (tipo === "crear_publicacion_habitacion") return "Cancelé la publicación. No se guardó ningún anuncio.";
        if (tipo === "reservar_visita_habitacion") return "Cancelé la reserva de visita. No se guardó ningún horario.";
        return "Cancelé la creación. No se agregó ningún evento.";
    }
    if (!confirma) {
        const accion = accionPendiente.tipo === "compra"
            ? "compra"
            : accionPendiente.tipo === "crear_publicacion_habitacion"
                ? "publicación"
                : accionPendiente.tipo === "reservar_visita_habitacion"
                    ? "reserva de visita"
                : "creación del evento";
        return `Tengo pendiente una ${accion}. Responde "confirmo" para continuar o "cancelar" para detenerla.`;
    }

    const pendiente = accionPendiente;
    try {
        if (pendiente.tipo === "crear_publicacion_habitacion") {
            const sesion = obtenerSesionShareRoom();
            if (sesion.correo !== pendiente.usuarioCorreo) {
                throw new Error("La sesión cambió. Solicita nuevamente la publicación.");
            }
            const publicacion = crearPublicacionHabitacion(
                pendiente.publicacion,
                sesion.correo,
                sesion.nombre
            );
            accionPendiente = null;
            enlacePublicacionCreada = "my-listings.html";
            return `La habitación "${publicacion.titulo}" quedó publicada en este navegador. La encontrarás en Mis publicaciones.`;
        }

        if (pendiente.tipo === "reservar_visita_habitacion") {
            const sesion = obtenerSesionShareRoom();
            if (sesion.correo !== pendiente.usuarioCorreo) {
                throw new Error("La sesión cambió. Solicita nuevamente la visita.");
            }
            const store = window.ShareRoomStore;
            if (!store) throw new Error("No se encontró el almacenamiento de ShareRoom.");
            const room = store.getRoomById(pendiente.roomId);
            const visita = store.scheduleVisit(
                pendiente.roomId,
                pendiente.dateTime,
                sesion.nombre
            );
            accionPendiente = null;
            return `Visita confirmada para "${room.title}" el ${formatearHorarioVisita(visita.dateTime)}. Quedó registrada solo en este navegador; no se envió un mensaje al propietario.`;
        }

        const sesion = obtenerSesionEvento();
        if (String(sesion.usuario.id) !== pendiente.usuarioId) {
            throw new Error("La sesión cambió. Solicita nuevamente la acción.");
        }
        if (pendiente.tipo === "compra") {
            return completarCompra(pendiente);
        }
        if (pendiente.tipo === "crear_evento") {
            const evento = crearEvento(pendiente.evento, sesion);
            accionPendiente = null;
            return `Evento "${evento.titulo}" creado. ID: ${evento.id}.`;
        }
        throw new Error("La acción pendiente no es válida.");
    } catch (error) {
        accionPendiente = null;
        throw error;
    }
}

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
        const mensajesError = {
            "not-allowed": "No se permitió el acceso al micrófono. Autoriza el micrófono en el navegador.",
            "service-not-allowed": "El servicio de reconocimiento de voz no está permitido.",
            "no-speech": "No se detectó voz. Inténtalo otra vez."
        };
        if (mensajesError[evento.error]) {
            mostrarMensaje(mensajesError[evento.error], "assistant");
        }
    };

} else {
    console.warn("El navegador no admite reconocimiento de voz.");
    if (botonMicrofono) {
        botonMicrofono.title = "El navegador no admite reconocimiento de voz. Prueba en Chrome o Edge.";
        botonMicrofono.setAttribute("aria-label", "Reconocimiento de voz no disponible");
    }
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
            - recomendar_habitaciones: recomienda hasta cinco
              habitaciones según filtros y gustos.
            - ver_detalle_habitacion: consulta la información
              completa de una habitación.
            - consultar_favoritos: muestra las habitaciones
              guardadas en favoritos.
            - consultar_visitas: consulta las visitas registradas
              y sus fechas y estados.
            - consultar_horarios_visita: muestra los horarios
              disponibles para visitar una habitación.
            - reservar_visita_habitacion: prepara una visita en
              un horario disponible y requiere confirmación.
            - crear_publicacion_habitacion: prepara una publicación
              de habitación y requiere confirmación explícita.
            - ver_mis_publicaciones: consulta los anuncios propios
              guardados en este navegador.
            - obtener_eventos: lista eventos de demostración y
              entradas disponibles con filtros.
            - recomendar_eventos: recomienda hasta cinco eventos
              según campus, precio, fechas y gustos.
            - comprar_evento: prepara una compra simulada.
            - ver_detalle_pago: consulta las compras de la sesión.
            - crear_evento: prepara la creación de un evento.
            - ver_mis_eventos: muestra los eventos del organizador.

            REGLAS:
            - Utiliza las herramientas cuando necesites
              información de las habitaciones o del usuario.
            - No inventes habitaciones, precios, direcciones,
              visitas ni horarios.
            - Si una búsqueda no devuelve resultados,
              comunícalo claramente.
            - Para reservar una visita, consulta los horarios
              primero si no se indicó uno. Reserva solo un horario
              disponible y espera la confirmación explícita.
            - No afirmes que una visita fue modificada o
              cancelada: no tienes herramientas para hacerlo.
            - No confundas los horarios disponibles con
              una visita ya reservada.
            - Para comprar o crear un evento, primero usa la
              herramienta y comunica el resumen y total. La
              aplicación pedirá confirmación explícita antes
              de guardar cualquier cambio.
            - Para publicar una habitación, solicita todos los
              datos requeridos, usa la herramienta y espera la
              confirmación explícita antes de guardarla.
            - Para recomendar habitaciones, usa la herramienta
              de recomendación; no inventes precios ni servicios.
            - Nunca digas que un anuncio quedó publicado antes
              de que la herramienta lo confirme. Aclara que se
              guarda solo en este navegador.
            - Nunca digas que un evento fue comprado o creado
              hasta que la herramienta lo confirme.
            - Las compras son simuladas y los eventos iniciales
              son datos de demostración.
            - Las acciones de creación y consulta de eventos
              propios requieren el rol organizador.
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
            name: "crear_publicacion_habitacion",
            description: "Prepara un anuncio de habitación. Requiere título, distrito, universidad cercana, dirección, descripción, tipo y precio mensual. Servicios y reglas son opcionales. La aplicación solicitará confirmación explícita antes de guardarlo en este navegador.",
            parameters: {
                type: "object",
                properties: {
                    titulo: { type: "string", description: "Título del anuncio, entre 8 y 120 caracteres." },
                    distrito: { type: "string", description: "Distrito de la habitación." },
                    universidad: { type: "string", description: "Universidad cercana." },
                    direccion: { type: "string", description: "Dirección o referencia del inmueble." },
                    descripcion: { type: "string", description: "Descripción de al menos 20 caracteres." },
                    tipo: { type: "string", enum: ["Privada", "Compartida", "Minidepartamento"] },
                    precio: { type: "number", description: "Precio mensual, mayor que cero." },
                    servicios: {
                        type: "array",
                        items: { type: "string", enum: ["WiFi", "Agua", "Luz", "Amoblado", "Cocina", "Lavandería"] }
                    },
                    reglas: {
                        type: "array",
                        items: { type: "string", enum: ["No fumar", "Sin fiestas", "Mascotas", "Visitas", "Silencio nocturno"] }
                    }
                },
                required: ["titulo", "distrito", "universidad", "direccion", "descripcion", "tipo", "precio"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "ver_mis_publicaciones",
            description: "Muestra los anuncios publicados por la persona que inició sesión, guardados en este navegador.",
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
            name: "recomendar_habitaciones",
            description: "Recomienda hasta cinco habitaciones según ubicación, presupuesto, tipo, servicios, reglas y gustos.",
            parameters: {
                type: "object",
                properties: {
                    location: { type: "string", description: "Distrito o ubicación preferida." },
                    minPrice: { type: "number", description: "Precio mensual mínimo." },
                    maxPrice: { type: "number", description: "Precio mensual máximo." },
                    types: {
                        type: "array",
                        items: { type: "string", enum: ["privada", "compartida", "minidepartamento"] }
                    },
                    services: {
                        type: "array",
                        items: { type: "string", enum: ["wifi", "amoblado", "bano-propio", "cocina", "lavanderia"] }
                    },
                    rules: {
                        type: "array",
                        items: { type: "string", enum: ["no-fumar", "sin-fiestas", "mascotas"] }
                    },
                    gustos: {
                        type: "array",
                        items: { type: "string" },
                        description: "Palabras sobre las preferencias de vivienda de la persona."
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
            description: "Consulta las visitas guardadas localmente, con habitación, fecha, hora y estado; puede filtrar por habitación o estado.",
            parameters: {
                type: "object",
                properties: {
                    roomId: { type: "string", description: "Identificador opcional de habitación." },
                    estado: { type: "string", enum: ["scheduled", "completed", "cancelled"], description: "Estado opcional de la visita." }
                },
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
    },
    {
        type: "function",
        function: {
            name: "reservar_visita_habitacion",
            description: "Prepara una reserva para visitar una habitación en un horario disponible. Consulta primero los horarios. La aplicación pedirá confirmación explícita antes de guardar la reserva local.",
            parameters: {
                type: "object",
                properties: {
                    roomId: { type: "string", description: "Identificador de la habitación." },
                    dateTime: { type: "string", description: "Horario exacto ofrecido por consultar_horarios_visita, en formato YYYY-MM-DDTHH:MM." }
                },
                required: ["roomId", "dateTime"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "obtener_eventos",
            description: "Lista próximos eventos con precio y entradas disponibles; puede filtrar por campus, precio máximo, fechas o texto.",
            parameters: {
                type: "object",
                properties: {
                    campus: { type: "string", description: "Campus donde se realiza el evento." },
                    precioMaximo: { type: "number", description: "Precio máximo por entrada." },
                    fechaDesde: { type: "string", description: "Fecha inicial en formato YYYY-MM-DD." },
                    fechaHasta: { type: "string", description: "Fecha final en formato YYYY-MM-DD." },
                    termino: { type: "string", description: "Palabra o tema para buscar en el título o ambiente." }
                },
                required: []
            }
        }
    },
    {
        type: "function",
        function: {
            name: "recomendar_eventos",
            description: "Recomienda hasta cinco próximos eventos con cupo según campus, precio, fechas y gustos.",
            parameters: {
                type: "object",
                properties: {
                    campus: { type: "string", description: "Campus preferido." },
                    precioMaximo: { type: "number", description: "Precio máximo por entrada." },
                    fechaDesde: { type: "string", description: "Fecha inicial en formato YYYY-MM-DD." },
                    fechaHasta: { type: "string", description: "Fecha final en formato YYYY-MM-DD." },
                    gustos: {
                        type: "array",
                        items: { type: "string" },
                        description: "Temas o actividades que le interesan a la persona."
                    }
                },
                required: []
            }
        }
    },
    {
        type: "function",
        function: {
            name: "comprar_evento",
            description: "Prepara una compra simulada. La aplicación solicitará confirmación explícita del total antes de guardar la compra.",
            parameters: {
                type: "object",
                properties: {
                    eventoId: { type: "string", description: "Identificador obtenido al listar o recomendar eventos." },
                    cantidad: { type: "integer", description: "Cantidad de entradas solicitadas." },
                    cupon: { type: "string", description: "Código de cupón opcional." }
                },
                required: ["eventoId", "cantidad"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "ver_detalle_pago",
            description: "Muestra las compras de la sesión, con código, evento, cantidad, precio, total, estado y fechas; puede filtrar por evento.",
            parameters: {
                type: "object",
                properties: {
                    eventoId: { type: "string", description: "Identificador opcional del evento." },
                    codigo: { type: "string", description: "Código UPC opcional de compra." }
                },
                required: []
            }
        }
    },
    {
        type: "function",
        function: {
            name: "crear_evento",
            description: "Prepara un evento nuevo. Solo organizadores. La aplicación solicitará confirmación explícita antes de guardarlo.",
            parameters: {
                type: "object",
                properties: {
                    titulo: { type: "string", description: "Título del evento." },
                    fecha: { type: "string", description: "Fecha futura en formato YYYY-MM-DD." },
                    hora: { type: "string", description: "Hora en formato 24 horas HH:MM." },
                    campus: { type: "string", description: "Campus del evento." },
                    ambiente: { type: "string", description: "Ambiente o lugar del evento." },
                    capacidad: { type: "integer", description: "Aforo máximo de personas." },
                    precio: { type: "number", description: "Precio de cada entrada; puede ser cero." }
                },
                required: ["titulo", "fecha", "hora", "campus", "ambiente", "capacidad", "precio"]
            }
        }
    },
    {
        type: "function",
        function: {
            name: "ver_mis_eventos",
            description: "Muestra únicamente los eventos del organizador de la sesión, con entradas vendidas y disponibles.",
            parameters: {
                type: "object",
                properties: {},
                required: []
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

function mostrarEnlacePublicaciones() {
    if (!enlacePublicacionCreada) return;
    const enlace = document.createElement("a");
    enlace.href = enlacePublicacionCreada;
    enlace.textContent = "Ir a Mis publicaciones";
    enlace.className = "assistant-message__link";
    mensajes.appendChild(enlace);
    enlacePublicacionCreada = null;
}

try {
    asegurarDatosEventos();
} catch (error) {
    console.error("No se pudieron inicializar los eventos de demostración:", error);
    mostrarMensaje(
        "No se pudieron inicializar los datos de eventos en este navegador.",
        "assistant"
    );
}

function guardarCompra(eventos, compras) {
    const almacenamiento = window.localStorage;
    const eventosAnteriores = almacenamiento.getItem(clavesEventos.eventos);
    try {
        almacenamiento.setItem(clavesEventos.eventos, JSON.stringify(eventos));
        almacenamiento.setItem(clavesEventos.compras, JSON.stringify(compras));
    } catch (error) {
        try {
            if (eventosAnteriores !== null) {
                almacenamiento.setItem(clavesEventos.eventos, eventosAnteriores);
            }
        } catch {
            throw new Error("No se pudo guardar la compra ni restaurar los cupos. Revisa el almacenamiento local.");
        }
        throw new Error(`No se pudo guardar la compra: ${error.message}`);
    }
}

function ejecutarHerramientaEvento(nombre, argumentos) {
    switch (nombre) {
        case "obtener_eventos":
            return listarEventos(argumentos).map(eventoParaRespuesta);
        case "recomendar_eventos":
            return recomendarEventos(argumentos);
        case "comprar_evento":
            return prepararCompra(argumentos);
        case "ver_detalle_pago": {
            const sesion = obtenerSesionEvento();
            const eventoId = String(argumentos.eventoId || "").trim();
            const codigo = String(argumentos.codigo || "").trim().toUpperCase();
            return leerCompras()
                .filter((compra) => String(compra.usuarioId) === String(sesion.usuario.id))
                .filter((compra) => !eventoId || compra.eventoId === eventoId)
                .filter((compra) => !codigo || String(compra.codigo).toUpperCase() === codigo)
                .map((compra) => ({
                    codigo: compra.codigo,
                    eventoId: compra.eventoId,
                    evento: compra.evento,
                    usuario: compra.usuario,
                    cantidad: compra.cantidad,
                    precio: compra.precio,
                    subtotal: compra.subtotal,
                    descuento: compra.descuento,
                    total: compra.total,
                    estado: compra.estado,
                    fechaCompra: compra.fechaCompra,
                    fechaEvento: compra.fechaEvento
                }));
        }
        case "crear_evento":
            return prepararCreacionEvento(argumentos);
        case "ver_mis_eventos": {
            const sesion = obtenerSesionEvento();
            if (sesion.rol !== "organizador") {
                throw new Error("Solo un organizador puede consultar sus eventos.");
            }
            return leerEventos()
                .filter((evento) => String(evento.organizadorId) === String(sesion.usuario.id))
                .map(eventoParaRespuesta);
        }
        default:
            return null;
    }
}

function ejecutarHerramientaPublicaciones(nombre, argumentos) {
    switch (nombre) {
        case "crear_publicacion_habitacion":
            return prepararPublicacionHabitacion(argumentos);
        case "ver_mis_publicaciones": {
            const sesion = obtenerSesionShareRoom();
            return leerPublicacionesHabitacion()
                .filter((publicacion) => {
                    const correo = String(publicacion.publicadaPor || "").trim().toLowerCase();
                    return publicacion.publicadaPorUsuario &&
                        (!correo || correo === sesion.correo) &&
                        publicacion.estado === "publicado";
                })
                .map((publicacion) => ({
                    id: publicacion.id,
                    titulo: publicacion.titulo,
                    distrito: publicacion.distrito,
                    precio: publicacion.precio,
                    estado: publicacion.estado
                }));
        }
        default:
            return null;
    }
}

function habitacionParaRespuesta(habitacion) {
    return {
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
    };
}

function recomendarHabitaciones(store, argumentos = {}) {
    const gustos = Array.isArray(argumentos.gustos)
        ? argumentos.gustos.map(normalizarTexto).filter(Boolean)
        : [];
    return store.getRooms(argumentos)
        .map((habitacion) => {
            const textoHabitacion = normalizarTexto([
                habitacion.title,
                habitacion.district,
                habitacion.location,
                habitacion.nearby,
                habitacion.description,
                ...(habitacion.services || []),
                ...(habitacion.amenities || []),
                ...(habitacion.rules || [])
            ].join(" "));
            const coincidencias = gustos.reduce(
                (total, gusto) => total + Number(textoHabitacion.includes(gusto)),
                0
            );
            return { habitacion, coincidencias };
        })
        .sort((a, b) =>
            b.coincidencias - a.coincidencias ||
            Number(b.habitacion.rating || 0) - Number(a.habitacion.rating || 0) ||
            a.habitacion.price - b.habitacion.price
        )
        .slice(0, 5)
        .map(({ habitacion }) => habitacionParaRespuesta(habitacion));
}


// ===== Ejecutar herramientas =====
function ejecutarHerramienta(nombre, argumentos) {
    if (!argumentos || typeof argumentos !== "object" || Array.isArray(argumentos)) {
        throw new Error("Los argumentos de la herramienta no tienen un formato válido.");
    }
    const resultadoEvento = ejecutarHerramientaEvento(nombre, argumentos);
    if (resultadoEvento !== null) return resultadoEvento;
    const resultadoPublicacion = ejecutarHerramientaPublicaciones(nombre, argumentos);
    if (resultadoPublicacion !== null) return resultadoPublicacion;

    const store = window.ShareRoomStore;

    if (!store) {
        throw new Error("No se encontró el almacenamiento de ShareRoom.");
    }

    switch (nombre) {
        case "buscar_habitaciones": {
            return store.getRooms(argumentos).map(habitacionParaRespuesta);
        }

        case "recomendar_habitaciones":
            return recomendarHabitaciones(store, argumentos);

        case "reservar_visita_habitacion":
            return prepararReservaVisita(argumentos);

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
            obtenerSesionShareRoom();
            const roomId = String(argumentos.roomId || "").trim();
            const estado = String(argumentos.estado || "").trim().toLowerCase();
            const etiquetasEstado = {
                scheduled: "Programada",
                completed: "Realizada",
                cancelled: "Cancelada"
            };

            return store.getVisits()
                .filter((visita) => !roomId || String(visita.roomId) === roomId)
                .filter((visita) => !estado || visita.status === estado)
                .map((visita) => {
                    const habitacion = store.getRoomById(visita.roomId);
                    const [date, time] = String(visita.dateTime || "").split("T");

                    return {
                        visitId: visita.id,
                        roomId: visita.roomId,
                        roomTitle: habitacion.title,
                        date,
                        time,
                        status: visita.status,
                        statusLabel: etiquetasEstado[visita.status] || visita.status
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
            const detalle = (await respuesta.text()).slice(0, 240);
            throw new Error(
                `La función de IA respondió ${respuesta.status}${detalle ? `: ${detalle}` : "."}`
            );
        }

        const datos = await respuesta.json();

        const mensajeIA = datos?.choices?.[0]?.message;
        if (!mensajeIA) {
            throw new Error("La función de IA devolvió una respuesta con formato inesperado.");
        }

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

                const respuestaHerramienta = {
                    role: "tool",
                    tool_call_id: llamada.id,
                    content: JSON.stringify(resultado)
                };
                historial.push(respuestaHerramienta);

                if (resultado?.confirmacionRequerida) {
                    historial.push({
                        role: "assistant",
                        content: resultado.mensaje
                    });
                    return resultado.mensaje;
                }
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
        let respuestaIA;
        if (accionPendiente) {
            respuestaIA = ejecutarAccionPendiente(consulta);
            historial.push({ role: "assistant", content: respuestaIA });
        } else {
            respuestaIA = await consultarGemini();
        }

        mensajes.lastElementChild.remove();

        mostrarMensaje(respuestaIA, "assistant");
        mostrarEnlacePublicaciones();
        hablarRespuesta(respuestaIA);

    } catch (error) {
        console.error("Error del agente:", error);

        mensajes.lastElementChild.remove();

        mostrarMensaje(
            error instanceof Error
                ? `No pude completar la solicitud: ${error.message}`
                : "No pude completar la solicitud por un error inesperado.",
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
