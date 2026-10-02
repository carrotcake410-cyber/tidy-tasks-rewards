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
  hogar: ["Cocina", "Baño", "Sala", "Dormitorio", "Área de lavado"],
  oficina: ["Recepción", "Escritorios", "Sala de reuniones", "Baños", "Cocina"],
  comercio: ["Área de ventas", "Escaparate", "Almacén", "Baño", "Caja"],
  hotel: ["Habitaciones", "Recepción", "Pasillos", "Baños comunes", "Área de desayuno"],
};

export const MODULOS_CURSO = [
  {
    numero: 1,
    titulo: "Fundamentos de la limpieza profesional",
    resumen: "Orden de trabajo, de arriba hacia abajo y de lo limpio a lo sucio.",
    puntos: [
      "Siempre de arriba hacia abajo: polvo primero, pisos al final.",
      "Divide cada ambiente en zonas y trabaja en una por vez.",
      "Preparación: reúne todos los insumos antes de empezar.",
    ],
  },
  {
    numero: 2,
    titulo: "Productos e insumos sin desperdicio",
    resumen: "Qué usar en cada superficie y cómo dosificar para gastar menos.",
    puntos: [
      "Desengrasante para cocina, desinfectante para baño, neutro para pisos.",
      "Nunca mezcles blanqueador con amoníaco ni con vinagre.",
      "Diluye según la etiqueta: más producto no limpia mejor.",
    ],
  },
  {
    numero: 3,
    titulo: "Microfibra y técnicas que ahorran tiempo",
    resumen: "El método de dos baldes y el plegado en cuatro caras.",
    puntos: [
      "Dobla el paño en cuatro: ocho caras limpias por paño.",
      "Usa dos recipientes: uno con solución y otro para enjuagar.",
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
      "Usa siempre guantes y ventila cuando utilices químicos fuertes.",
      "Dobla las rodillas, no la espalda; usa un mango largo.",
      "Cierre: lava los paños, seca los recipientes y repone los faltantes.",
    ],
  },
] as const;

export const CONSEJOS_PREMIUM = [
  "Un poco de vinagre blanco en el agua para el piso deja brillo sin marcas.",
  "Limpia la ducha justo después de bañarte: el vapor facilita el trabajo.",
  "Bicarbonato + agua tibia = pasta para juntas de azulejos.",
  "Programa un temporizador de 10 minutos y concéntrate en una sola superficie: aprovecharás mejor el tiempo.",
  "Las microfibras se lavan sin suavizante, si no pierden poder de absorción.",
  "Aspira antes de pasar el paño, en todos los ambientes.",
  "Guarda un kit pequeño en cada ambiente para limpiar mucho más rápido.",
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
