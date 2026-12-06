import { catalogPhotoRoot, catalogPhotos } from "./catalogPhotos.js";

const photo = (src, label, alt) => ({ type: "image", src, label, alt });
const cover = (id) => {
  const [featured] = catalogPhotos[id];
  return photo(catalogPhotoRoot + "featured/" + id + ".jpg", featured.label, featured.alt);
};
const officialVideo = (id, title, duration) => ({ type: "video", id, title, duration, label: "Video oficial" });
export const products = [
  {
    id: "sheer-elegance",
    name: "Sheer Elegance",
    short: "Dos planos de tejido alternan franjas transparentes y opacas para graduar la luz sin subir la cortina.",
    media: [
      cover("sheer-elegance"),
      officialVideo("zAzVjkM23tc", "Instalación Sheer Elegance Penta13 con Kit Duo", "5:11"),
    ],
    tag: "Luz graduable",
    filters: ["luz", "decorar"],
    ideal: "Salas, estudios y habitaciones donde quieres luz suave y privacidad flexible.",
    material: "Tejido doble con franjas traslúcidas y opacas.",
    control: "Cadena, sistema PULL o motorización.",
    system: "Standard, Binovo, Versátil o Trishade Día y Noche.",
    facts: ["Gradúa la luz alineando sus franjas", "Opción manual o motorizada", "Cuatro sistemas según tamaño y uso"],
  },
  {
    id: "vertesse",
    name: "Sheer Vertesse",
    short: "Velo vertical ondulado cuyas lamas giran para abrir la vista o crear privacidad.",
    media: [
      cover("vertesse"),
      officialVideo("yop8WvPO9gY", "Modelo 3D Sheer Vertesse", "0:39"),
    ],
    tag: "Velo vertical", filters: ["luz", "grandes", "decorar"],
    ideal: "Puertaventanas y ventanales de piso a techo con una caída ligera.",
    material: "Velo 100% poliéster con ondas verticales.",
    control: "Cordel y cadena, o motorización Motion o Pentagrama.",
    system: "El tipo de recogida depende del accionamiento. Hasta 5,80 m con sistema manual o Motion. Con motor Pentagrama y unión, hasta 7 m.",
    facts: ["Lamas que giran como una vertical", "Riel de aluminio de bajo perfil", "Instalación a muro o techo"],
  },
  {
    id: "enrollable-screen",
    name: "Enrollable Screen",
    short: "Filtra resplandor y calor mientras conserva la relación visual con el exterior.",
    media: [
      cover("enrollable-screen"),
      officialVideo("7uVuFEMrZDY", "Persianas Enrollables Pentagrama", "0:13"),
    ],
    tag: "Vista + protección", filters: ["luz", "termico", "grandes"],
    ideal: "Salas, oficinas y fachadas expuestas al sol.",
    material: "Tejido técnico Screen en distintos niveles de apertura.",
    control: "Cadena o motor; integración con control y app.",
    system: "Rollo visible o cabezal de 3, 4 o 5 pulgadas; seis perfiles inferiores.",
    facts: ["Reduce el deslumbramiento", "Conserva vista según apertura", "Cabezal opcional para ocultar el rollo"],
  },
  {
    id: "enrollable-blackout",
    name: "Enrollable Blackout",
    short: "Tejido opaco para reducir intensamente la entrada de luz con una apariencia limpia y precisa.",
    media: [
      cover("enrollable-blackout"),
      officialVideo("qCX6yIyBl-E", "Enrollables: sistema de inserto", "1:05"),
    ],
    tag: "Oscuridad", filters: ["oscuridad", "termico"],
    ideal: "Habitaciones, salas de TV y espacios de descanso.",
    material: "Tejido Blackout opaco; variedad de colores y acabados.",
    control: "Cadena o motor; control remoto y automatización.",
    system: "Compatible con cabezales y perfiles que mejoran el cierre visual.",
    facts: ["Alto control de luz con tejido opaco", "Acabado minimalista", "Compatible con automatización"],
  },
  {
    id: "onda-serena", name: "Onda Serena", tag: "Caída textil",
    short: "La suavidad de una cortina tradicional con ondas uniformes, ligeras y contemporáneas.",
    media: [
      cover("onda-serena"),
      officialVideo("_UUP5FuwZoI", "Spot Cortina Onda Serena", "1:05"),
    ],
    filters: ["luz", "grandes", "decorar"],
    ideal: "Salas, alcobas, esquinas y ventanas curvas que buscan calidez.",
    material: "Velos, traslúcidos, decorativos y opciones Blackout.",
    control: "Manual o motorizada con control remoto o app.",
    system: "Una reata técnica mantiene ondas tipo ola sobre un riel moderno.",
    facts: ["Caída continua con ondas tipo ola", "Se adapta a curvas y esquinas", "Amplia colección de telas"],
  },
  {
    id: "panel-japones", name: "Panel Japonés", tag: "Grandes vanos",
    short: "Paneles anchos y superpuestos que se desplazan con suavidad para cubrir grandes vanos.",
    media: [
      cover("panel-japones"),
      officialVideo("yDJPIBatdJM", "Nuestros Paneles Japoneses son únicos", "1:48"),
    ],
    filters: ["grandes", "oscuridad", "decorar"],
    ideal: "Puertaventanas, divisiones y ventanales amplios.",
    material: "Telas decorativas, traslúcidas, opacas, Screen o Blackout.",
    control: "Bastón, cordel o motor.",
    system: "Riel multivía; recoge a derecha, izquierda, centro o extremos.",
    facts: ["Concepto modular y minimalista", "Muy poco espacio de instalación", "Paneles desmontables con velcro o platina"],
  },
  {
    id: "honeycell", name: "Honeycell", tag: "Aislamiento",
    short: "Celdas de tejido atrapan aire para mejorar el confort térmico y acústico ocupando muy poco espacio.",
    media: [
      cover("honeycell"),
      officialVideo("RbgMu0OwitI", "Instalación y presentaciones Honeycell", "3:56"),
    ],
    filters: ["termico", "oscuridad", "luz"],
    ideal: "Alcobas y espacios donde importan la temperatura, el silencio y un cierre compacto.",
    material: "Tejidos celulares en velo, traslúcido y Blackout.",
    control: "Omnirise, TwinPull ChildSafety, PULL o motor.",
    system: "Estándar, Día y Noche o Top Down Bottom Up.",
    facts: ["Celdas que aíslan temperatura y ruido", "Casi no deja luces laterales", "Combina dos tejidos en un cabezal"],
  },
  {
    id: "romana", name: "Romana", tag: "Pliegues suaves",
    short: "Pliegues horizontales definidos aportan calidez y una presencia textil más arquitectónica.",
    media: [
      cover("romana"),
      officialVideo("xZTr52m6o44", "Instalación Romana Omnirise", "2:16"),
    ],
    filters: ["decorar", "luz", "oscuridad"],
    ideal: "Salas y habitaciones clásicas, cálidas o contemporáneas.",
    material: "Telas traslúcidas, Screen o Blackout con perfiles posteriores de aluminio.",
    control: "Cordel, cadena continua o motor.",
    system: "Standard, Omnirise, Dos en Uno o Top Down Bottom Up.",
    facts: ["Pliegues definidos y uniformes", "Perfiles coordinados con la tela", "Cuatro configuraciones disponibles"],
  },
  {
    id: "vertical", name: "Vertical", tag: "Giro preciso",
    short: "Lamas verticales giratorias para controlar con precisión el paso de luz y la privacidad.",
    media: [
      cover("vertical"),
      officialVideo("tG0lk1_A7lA", "Motor para Verticales y Sheer Vertesse", "1:09"),
    ],
    filters: ["grandes", "luz", "oscuridad"],
    ideal: "Salas, comedores, oficinas e incluso ventanas inclinadas.",
    material: "Lamas de 9 o 13 cm en traslúcido, Screen o Blackout.",
    control: "Cordel y bastón o motorización.",
    system: "Riel de bajo perfil con lengüetas equidistantes.",
    facts: ["Gradúa la luz con el giro de las lamas", "Útil en ventanas inclinadas", "Colección especial Maxi13"],
  },
  {
    id: "viewtex", name: "Viewtex", tag: "Fácil cuidado",
    short: "Láminas livianas de poliéster que suben, bajan y giran para controlar vista y privacidad.",
    media: [
      cover("viewtex"),
      officialVideo("SSFxz77zcpo", "Spot Viewtex", "1:00"),
    ],
    filters: ["luz", "termico"],
    ideal: "Cocinas, baños y áreas amplias donde importa una limpieza sencilla.",
    material: "Láminas de poliéster de 5 cm con recubrimiento nanocerámico antiestático.",
    control: "Cordeles, unimando o motor.",
    system: "Cinta decorativa de algodón o escalerilla de cordón.",
    facts: ["Resiste agua, polvo y rayones", "Apta para ambientes húmedos", "Material liviano y flexible"],
  },
  {
    id: "classic-50", name: "Classic 50", tag: "Aluminio",
    short: "Láminas anchas de aluminio crean una estética industrial y un control directo del resplandor.",
    media: [
      cover("classic-50"),
      officialVideo("imkOZLIlUo4", "Motor para Classic 50, Viewtex y Macromadera", "2:19"),
    ],
    filters: ["luz", "decorar"],
    ideal: "Cocinas, baños, estudios y ambientes modernos.",
    material: "Láminas templadas de aluminio de 5 cm, planas o perforadas.",
    control: "Manual, PULL o motorizada.",
    system: "Presentación con escalerilla o cinta decorativa de algodón.",
    facts: ["Aluminio flexible y resistente", "Láminas planas o perforadas", "Limpieza y mantenimiento sencillos"],
  },
  {
    id: "mini-micro", name: "Mini y Micropersiana", tag: "Versátil",
    short: "Una solución compacta de aluminio, durable y precisa para ventanas pequeñas o de uso intenso.",
    media: [
      cover("mini-micro"),
    ],
    filters: ["luz", "termico"],
    ideal: "Baños, cocinas, oficinas y habitaciones infantiles.",
    material: "Aluminio resistente a humedad, desgaste y cambios de temperatura.",
    control: "Cordeles tradicionales o sistema Unimando.",
    system: "Presentaciones con distinta cantidad de laminillas según el nivel de privacidad.",
    facts: ["No se oxida ni se deforma", "Gran abanico de colores", "Control preciso del ingreso de luz"],
  },
];


export const productIds = products.map((product) => product.id);
