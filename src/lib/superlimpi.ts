export const APP_NAME = "Superlimpi.app";
export const ESLOGAN = "Limpieza con Superpoderes";

export const TIPOS_ESPACIO = [
  { value: "hogar", label: "Hogar", emoji: "🏠" },
  { value: "oficina", label: "Oficina", emoji: "🏢" },
  { value: "comercio", label: "Comercio", emoji: "🛍️" },
  { value: "hotel", label: "Hotel", emoji: "🛏️" },
] as const;

export type TipoEspacio = (typeof TIPOS_ESPACIO)[number]["value"];

export const AMBIENTES_SUGERIDOS: Record<TipoEspacio, string[]> = {
  hogar: ["Cocina", "Baño", "Living", "Dormitorio", "Lavadero"],
  oficina: ["Recepción", "Escritorios", "Sala de reuniones", "Baños", "Cocina"],
  comercio: ["Salón de ventas", "Vidriera", "Depósito", "Baño", "Caja"],
  hotel: ["Habitaciones", "Lobby", "Pasillos", "Baños comunes", "Desayunador"],
};

export const MODULOS_CURSO = [
  {
    numero: 1,
    titulo: "Fundamentos de la limpieza profesional",
    resumen: "Orden de trabajo, de arriba hacia abajo y de lo limpio a lo sucio.",
    puntos: [
      "Siempre de arriba hacia abajo: polvo primero, pisos al final.",
      "Dividí cada ambiente en zonas y trabajá una por vez.",
      "Preparación: juntá todos los insumos antes de empezar.",
    ],
  },
  {
    numero: 2,
    titulo: "Productos e insumos sin desperdicio",
    resumen: "Qué usar en cada superficie y cómo dosificar para gastar menos.",
    puntos: [
      "Desengrasante para cocina, desinfectante para baño, neutro para pisos.",
      "Nunca mezclar lavandina con amoníaco ni con vinagre.",
      "Diluí según la etiqueta: más producto no limpia mejor.",
    ],
  },
  {
    numero: 3,
    titulo: "Microfibra y técnicas que ahorran tiempo",
    resumen: "El método de dos baldes y el plegado en cuatro caras.",
    puntos: [
      "Plegá el paño en cuatro: ocho caras limpias por paño.",
      "Dos baldes: uno con solución, otro para enjuagar.",
      "Movimientos en S para no volver a pasar por lo ya limpio.",
    ],
  },
  {
    numero: 4,
    titulo: "Rutinas: diaria, semanal y profunda",
    resumen: "Cómo armar un plan que se pueda sostener todas las semanas.",
    puntos: [
      "Diario: 15 minutos de mantenimiento por ambiente clave.",
      "Semanal: pisos, baños a fondo y cambio de ropa blanca.",
      "Profunda: una zona grande por mes, agendada.",
    ],
  },
  {
    numero: 5,
    titulo: "Seguridad, ergonomía y cierre de trabajo",
    resumen: "Cuidar el cuerpo y dejar todo listo para la próxima vez.",
    puntos: [
      "Guantes siempre y ventilación cuando usás químicos fuertes.",
      "Doblá las rodillas, no la espalda; usá mango largo.",
      "Cierre: lavá los paños, secá los baldes y reponé faltantes.",
    ],
  },
] as const;

export const CONSEJOS_PREMIUM = [
  "Un chorrito de vinagre blanco en el agua del piso deja brillo sin marcas.",
  "Limpiá la ducha apenas terminás de bañarte: el vapor hace la mitad del trabajo.",
  "Bicarbonato + agua tibia = pasta para juntas de azulejos.",
  "Poné un timer de 10 minutos y atacá solo una superficie: rinde muchísimo.",
  "Las microfibras se lavan sin suavizante, si no pierden poder de absorción.",
  "Aspiradora antes del trapo: siempre, en todos los ambientes.",
  "Guardá un kit chico por ambiente y vas a limpiar el doble de rápido.",
];

export const MUSICA_PREMIUM = [
  { nombre: "Turbo Limpieza", bpm: 128, duracion: "45 min", color: "bg-primary" },
  { nombre: "Mañana Fresca", bpm: 104, duracion: "30 min", color: "bg-verde" },
  { nombre: "Modo Héroe", bpm: 140, duracion: "25 min", color: "bg-rojo" },
  { nombre: "Calma y Orden", bpm: 88, duracion: "60 min", color: "bg-accent" },
];

export function formatMinutes(min: number | null | undefined) {
  if (min == null) return "—";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function formatMoney(n: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}
