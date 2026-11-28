/* Datos compartidos por la búsqueda, los perfiles y el contacto de roomies. */
(() => {
  const roomies = [
    {
      id: "1",
      name: "Lucía Mendoza",
      age: 23,
      study: "Psicología",
      institution: "PUCP",
      locations: ["Pueblo Libre", "San Miguel"],
      budget: { min: 750, max: 950 },
      entry: "Octubre",
      verified: true,
      image: "../../img/profiles/lucia.png",
      description: "Soy tranquila, ordenada y disfruto cocinar los fines de semana. Estudio por las tardes y trabajo remoto dos días. Busco compartir un hogar respetuoso, con acuerdos claros y buena comunicación.",
      habits: ["No fuma", "Sin mascotas", "Ordenada", "Visitas ocasionales"],
      extraHabits: ["Duerme alrededor de las 23:00", "Cocina compartida"],
      compatibility: { total: 91, schedule: 94, order: 88, social: 82 },
      reviews: {
        rating: 4.5,
        count: 1,
        items: [{ text: "Lucía es responsable y siempre cumple los acuerdos del hogar.", author: "Camila Rojas", context: "Anterior roomie" }]
      },
      reference: { text: "Lucía cuidaba los espacios comunes y siempre avisaba con tiempo cuando necesitaba coordinar algo en casa.", author: "Camila Rojas", context: "Compartieron departamento" },
      activity: "Activa recientemente",
      responseTime: "Responde en menos de 2 horas",
      initialMessages: [
        { sender: "me", text: "Hola, vi tu perfil y creo que podríamos ser buenas roomies. ¿Sigues buscando en Pueblo Libre?" },
        { sender: "roomie", text: "¡Hola! Sí, todavía estoy buscando. Me interesa una habitación cerca de la PUCP." },
        { sender: "me", text: "Perfecto. Tengo una habitación disponible desde el 15 de octubre." },
        { sender: "roomie", text: "¡Sí! Podemos coordinar una visita después de las 5:00 p. m." }
      ]
    },
    {
      id: "2",
      name: "Diego Ramos",
      age: 27,
      study: "Ingeniería",
      institution: "PUCP",
      locations: ["San Miguel"],
      budget: { min: 800, max: 1100 },
      entry: "Agosto",
      image: "../../img/profiles/diego.png",
      description: "Estudio Ingeniería en la PUCP y busco compartir un espacio tranquilo en San Miguel. Me gusta mantener las áreas comunes ordenadas y coordinar con claridad las tareas del hogar.",
      habits: ["No fuma", "Sin mascotas", "Ordenado", "Prefiere espacios tranquilos"],
      extraHabits: ["Coordina las visitas con anticipación", "Respeta los horarios de descanso"],
      compatibility: { total: 86, schedule: 88, order: 84, social: 80 },
      reviews: {
        rating: 4.6,
        count: 1,
        items: [{ text: "Mantiene una comunicación clara y cuida los espacios compartidos.", author: "Valeria Soto", context: "Anterior compañera de piso" }]
      },
      reference: { text: "Diego es respetuoso y siempre se ocupa de dejar ordenadas las áreas que comparte.", author: "Andrés León", context: "Anterior compañero de piso" },
      activity: "Activo recientemente",
      responseTime: "Suele responder durante el día",
      initialMessages: [
        { sender: "me", text: "Hola Diego, vi que buscas en San Miguel. ¿Sigues buscando roomie?" },
        { sender: "roomie", text: "¡Hola! Sí, busco compartir cerca de la PUCP." },
        { sender: "me", text: "¿Qué aspectos te parecen importantes para convivir?" },
        { sender: "roomie", text: "Para mí ayudan mucho el orden y conversar los acuerdos desde el inicio." }
      ]
    },
    {
      id: "3",
      name: "Mariana Torres",
      age: 23,
      study: "Comunicaciones",
      institution: "UPC",
      locations: ["Surco"],
      budget: { min: 900, max: 1200 },
      entry: "Septiembre",
      image: "../../img/profiles/mariana.png",
      description: "Estudio Comunicaciones en la UPC y busco vivir en Surco para estar cerca de mis actividades. Valoro un hogar organizado, respetuoso y con acuerdos claros para compartir los espacios.",
      habits: ["No fuma", "Sin mascotas", "Ordenada", "Le gusta cocinar en casa"],
      extraHabits: ["Prefiere coordinar las visitas", "Mantiene horarios de descanso regulares"],
      compatibility: { total: 79, schedule: 82, order: 80, social: 75 },
      reviews: {
        rating: 4.4,
        count: 1,
        items: [{ text: "Es considerada con los espacios comunes y conversa los acuerdos de convivencia.", author: "Paola Ríos", context: "Anterior compañera de piso" }]
      },
      reference: { text: "Mariana es organizada y siempre mantiene una comunicación amable y directa.", author: "Daniela Vega", context: "Anterior compañera de piso" },
      activity: "Activa recientemente",
      responseTime: "Suele responder durante el día",
      initialMessages: [
        { sender: "me", text: "Hola Mariana, vi que buscas en Surco. ¿Sigues buscando un lugar para compartir?" },
        { sender: "roomie", text: "Hola, sí. Me gustaría encontrar un hogar tranquilo y organizado." },
        { sender: "me", text: "¿Qué horarios tienes normalmente por tus estudios?" },
        { sender: "roomie", text: "Mis horarios varían según las clases, pero suelo avisar y coordinar con anticipación." }
      ]
    }
  ];

  window.SHAREROOM_ROOMIES = Object.freeze(roomies.map((roomie) => Object.freeze(roomie)));
})();
