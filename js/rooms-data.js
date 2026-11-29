// Fuente compartida de publicaciones para búsqueda y detalle.
// Los campos complementarios y las calificaciones de las tres publicaciones nuevas
// son datos de demostración, centralizados para que no cambien al recargar.
window.SHAREROOM_ROOM_LABELS = {
  types: { privada: "Habitación privada", compartida: "Habitación compartida", minidepartamento: "Minidepartamento" },
  features: { wifi: "WiFi", amoblado: "Amoblada", "bano-propio": "Baño propio", cocina: "Cocina", lavanderia: "Lavandería" },
  rules: { "no-fumar": "No fumar", "sin-fiestas": "Sin fiestas", "mascotas-conversar": "Mascotas a conversar", "limpieza-semanal": "Limpieza semanal" }
};

window.SHAREROOM_ROOMS = [
  {
    id: "1",
    title: "Habitación en San Miguel",
    district: "San Miguel",
    cardReference: "12 min PUCP",
    detailLocation: "San Miguel · A 12 min de la PUCP",
    price: 980,
    image: "habitacion-01.png",
    type: "privada",
    features: ["wifi", "amoblado", "bano-propio"],
    rules: ["no-fumar", "sin-fiestas"],
    description: "Habitación privada amoblada en San Miguel, con baño propio y conexión WiFi. La referencia de ubicación indicada en la publicación es a 12 minutos de la PUCP. Tipo y normas complementarios: datos de demostración.",
    owner: "Anunciante de demostración",
    ownerStatus: "Publicación de demostración",
    available: "1 de diciembre",
    guarantee: 980,
    photos: ["habitacion-01.png"],
    rating: 4.7,
    ratingCount: 18
  },
  {
    id: "2",
    title: "Habitación amoblada en Miraflores",
    district: "Miraflores",
    cardReference: "Amoblada",
    detailLocation: "Miraflores",
    price: 1250,
    image: "habitacion-02.png",
    type: "privada",
    features: ["wifi", "amoblado", "cocina"],
    rules: ["no-fumar", "mascotas-conversar"],
    description: "Habitación privada amoblada en Miraflores, con acceso a WiFi y cocina compartida. Las características adicionales, el tipo y las normas de convivencia son datos de demostración.",
    owner: "Anunciante de demostración",
    ownerStatus: "Publicación de demostración",
    available: "15 de diciembre",
    guarantee: 1250,
    photos: ["habitacion-02.png"],
    rating: 4.6,
    ratingCount: 11
  },
  {
    id: "3",
    title: "Habitación en Surco",
    district: "Surco",
    cardReference: "Servicios incluidos",
    detailLocation: "Surco · Servicios incluidos",
    price: 850,
    image: "habitacion-03.png",
    type: "compartida",
    features: ["wifi", "amoblado", "lavanderia"],
    rules: ["sin-fiestas", "limpieza-semanal"],
    description: "Habitación compartida en Surco con servicios incluidos. WiFi, mobiliario, lavandería y normas son datos complementarios de demostración; la publicación indica que los servicios están incluidos.",
    owner: "Anunciante de demostración",
    ownerStatus: "Publicación de demostración",
    available: "1 de enero",
    guarantee: 850,
    photos: ["habitacion-03.png"],
    rating: 4.8,
    ratingCount: 9
  },
  {
    id: "4",
    title: "Habitación luminosa en Pueblo Libre",
    district: "Pueblo Libre",
    cardReference: "Jr. Andalucía 245 · A 8 min de la PUCP",
    detailLocation: "Jr. Andalucía 245 · A 8 min de la PUCP",
    price: 890,
    image: "detail-main.png",
    type: "privada",
    features: ["wifi", "amoblado", "cocina", "lavanderia"],
    rules: ["no-fumar", "sin-fiestas", "mascotas-conversar", "limpieza-semanal"],
    description: "Habitación privada con buena iluminación, escritorio y clóset. El departamento se comparte con dos estudiantes. Los servicios de agua e internet están incluidos; luz según consumo.",
    owner: "Carlos",
    ownerStatus: "Identidad verificada",
    ownerImage: "../../img/profiles/carlos.png",
    available: "15 de octubre",
    guarantee: 890,
    photos: ["detail-main.png", "detail-desk.png", "detail-closet.png"],
    rating: 4.5,
    ratingCount: 6
  }
];
