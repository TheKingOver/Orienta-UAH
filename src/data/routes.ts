export type CampusSector = 'Campus Central' | 'Campus Norte' | 'Campus Poniente';

export interface CampusRoute {
  id: string;
  destination: string;
  shortName: string;
  mapNumber: string;
  building: string;
  sector: CampusSector;
  origin: string;
  crossesStreet: boolean;
  streetCrossed: string | null;
  steps: string[];
  visualReference: string;
  estimatedMinutes: number;
  routeImage: string;
  mapPoint: { x: number; y: number };
  keywords: string[];
}

export const MAP_DIMENSIONS = {
  width: 846,
  height: 1026,
} as const;

export const FIXED_ORIGIN = {
  name: 'Entrada Alameda',
  address: "Av. Libertador Bernardo O'Higgins 1825 · Salida Metro Los Héroes",
  shortAddress: 'Metro Los Héroes · Entrada Principal',
  mapPoint: { x: 491, y: 963 },
} as const;

export interface RouteLegendItem {
  id: string;
  label: string;
  description: string;
  color: string;
  lineStyle: 'pin' | 'solid' | 'dashed' | 'destination';
}

export const ROUTE_LEGEND: RouteLegendItem[] = [
  {
    id: 'origin',
    label: 'Inicio fijo',
    description: 'Entrada Alameda (Metro Los Héroes)',
    color: '#1F3347',
    lineStyle: 'pin',
  },
  {
    id: 'central',
    label: 'Campus Central',
    description: 'Recorrido interior por patios y pasillos',
    color: '#0077B6',
    lineStyle: 'solid',
  },
  {
    id: 'crossing',
    label: 'Cruce de calle',
    description: 'Erasmo Escala, Cienfuegos o Alm. Barroso',
    color: '#D62828',
    lineStyle: 'dashed',
  },
  {
    id: 'external',
    label: 'Campus Norte / Poniente',
    description: 'Tramo interior desde el portón al edificio',
    color: '#2A9D8F',
    lineStyle: 'solid',
  },
  {
    id: 'destination',
    label: 'Destino',
    description: 'Acceso al edificio o bloque de salas',
    color: '#F05032',
    lineStyle: 'destination',
  },
];

export const CAMPUS_ROUTES: CampusRoute[] = [
  {
    id: 'RUT-01',
    destination: 'Salas A',
    shortName: 'Salas A',
    mapNumber: '1',
    building: 'Edificio San Alberto Hurtado (Fac. de Ingeniería)',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda.',
      'Avanza unos metros hacia el interior.',
      'El Edificio San Alberto Hurtado queda inmediatamente junto al acceso principal.',
      'Ingresa por la puerta principal del edificio para buscar tu Sala A.',
    ],
    visualReference:
      'Es el primer edificio grande apenas entras por Alameda. Tiene acceso por ascensores o escalera junto al mesón de los guardias.',
    estimatedMinutes: 1,
    routeImage: '/assets/aistudio/Salas_A_f3f8966b.png',
    mapPoint: { x: 465, y: 848 },
    keywords: ['salas a', 'ingenieria', 'san alberto hurtado', 'edificio 1', '1', 'a'],
  },
  {
    id: 'RUT-02',
    destination: 'Salas E / Auditorio Manuel Larraín',
    shortName: 'Salas E · Aud. M. Larraín',
    mapNumber: '11',
    building: 'Edificio Manuel Larraín',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y camina derecho hacia el norte por el patio central.',
      'Pasarás dejando a tu derecha Casa Central (2), Biblioteca Central (3) y Casino Central (4).',
      'Sigue recto pasando al costado del Ágora (10).',
      'Al fondo del patio central, frente a ti verás el Edificio Manuel Larraín (Salas E).',
    ],
    visualReference:
      'Camino completamente recto hacia el fondo del campus. Pasarás al lado del Casino y luego junto al Ágora central.',
    estimatedMinutes: 4,
    routeImage: '/assets/aistudio/Salas_E_ca36db13.png',
    mapPoint: { x: 491, y: 382 },
    keywords: ['salas e', 'manuel larrain', 'auditorio', 'edificio 11', '11', 'e'],
  },
  {
    id: 'RUT-03',
    destination: 'Salas K',
    shortName: 'Salas K',
    mapNumber: '13',
    building: 'Casa Luis de Valdivia SJ (Fac. de Derecho)',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y avanza por el patio central hacia el norte.',
      'Pasa entre el Espacio Vicente Huidobro (16) a tu izquierda y la Biblioteca (3) a tu derecha.',
      'Al llegar a la altura de Aula Magna (14), gira a la izquierda hacia calle Cienfuegos.',
      'Verás el acceso a Casa Luis de Valdivia (Salas K) al costado izquierdo.',
    ],
    visualReference:
      'Toma como guía el Aula Magna (14) y Casa Vicente Huidobro (15); las Salas K quedan hacia el borde oeste (lado calle Cienfuegos).',
    estimatedMinutes: 3,
    routeImage: '/assets/aistudio/Salas_K_136dce6e.png',
    mapPoint: { x: 356, y: 500 },
    keywords: ['salas k', 'derecho', 'luis de valdivia', 'edificio 13', '13', 'k'],
  },
  {
    id: 'RUT-04',
    destination: 'Salas N / Sala Melina Furman',
    shortName: 'Salas N · Melina Furman',
    mapNumber: '23',
    building: 'Edificio Salas N',
    sector: 'Campus Norte',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: true,
    streetCrossed: 'Erasmo Escala',
    steps: [
      'Ingresa por Entrada Alameda y cruza todo el Campus Central en línea recta hacia el norte (pasando Casino 4 y Ágora 10).',
      'Sal por el portón norte hacia calle Erasmo Escala (entre Edificio 11 y 9).',
      'Cruza calle Erasmo Escala y entra al Campus Norte por el acceso entre Casas 19 y 20.',
      'Camina hacia el fondo norte del patio hasta llegar al edificio de Salas N (23).',
    ],
    visualReference:
      'Debes salir del Campus Central y cruzar la calle Erasmo Escala. Al entrar al Campus Norte, sigue hasta el último edificio del fondo.',
    estimatedMinutes: 6,
    routeImage: '/assets/aistudio/Salas_N_58136bc9.png',
    mapPoint: { x: 511, y: 69 },
    keywords: ['salas n', 'melina furman', 'campus norte', 'erasmo escala', '23', 'n'],
  },
  {
    id: 'RUT-05',
    destination: 'Salas de Arte',
    shortName: 'Salas de Arte',
    mapNumber: '21',
    building: 'Salas de Arte',
    sector: 'Campus Norte',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: true,
    streetCrossed: 'Erasmo Escala',
    steps: [
      'Recorre el Campus Central hacia el norte hasta el portón de salida en Erasmo Escala.',
      'Cruza Erasmo Escala e ingresa al Campus Norte (entre Casas 19 y 20).',
      'Avanza hacia el patio interior y gira ligeramente a la derecha, detrás de Casa Patricio Cariola (19).',
      'Encontrarás el bloque de Salas de Arte (21).',
    ],
    visualReference:
      'Queda en el Campus Norte, en el sector derecho del patio interior, justo antes de Dirección de Admisión (22).',
    estimatedMinutes: 5,
    routeImage: '/assets/aistudio/Salas_de_Artes_091fb00d.png',
    mapPoint: { x: 538, y: 155 },
    keywords: ['arte', 'salas de arte', 'artes', 'campus norte', '21'],
  },
  {
    id: 'RUT-06',
    destination: 'Salas L',
    shortName: 'Salas L',
    mapNumber: '25',
    building: 'Casa Pierre Bigo SJ',
    sector: 'Campus Poniente',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: true,
    streetCrossed: 'Cienfuegos',
    steps: [
      'Ingresa por Entrada Alameda y avanza por la vereda hacia calle Cienfuegos o por el patio central hacia el poniente.',
      'Gira hacia calle Cienfuegos y cruza la calle en dirección al Campus Poniente (acceso junto al bloque 26).',
      'Avanza hacia el sector norte de esa manzana, pasando el bloque 26.',
      'Llegarás a Casa Pierre Bigo SJ (Salas L, bloque 25).',
    ],
    visualReference:
      'Cruza calle Cienfuegos hacia el Campus Poniente junto al Centro Deportivo (26) y avanza un poco más al norte hasta el bloque 25.',
    estimatedMinutes: 5,
    routeImage: '/assets/aistudio/Salas_L_a8970712.png',
    mapPoint: { x: 141, y: 432 },
    keywords: ['salas l', 'pierre bigo', 'campus poniente', 'cienfuegos', '25', 'l'],
  },
  {
    id: 'RUT-07',
    destination: 'Salas J / Centro Deportivo',
    shortName: 'Salas J · Centro Deportivo',
    mapNumber: '26',
    building: 'Casa Jorge González Förster SJ',
    sector: 'Campus Poniente',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: true,
    streetCrossed: 'Cienfuegos',
    steps: [
      'Desde Entrada Alameda, avanza hacia calle Cienfuegos (por la vereda de Alameda o saliendo por el costado del Campus Central).',
      'Cruza calle Cienfuegos hacia el poniente en dirección al bloque 26.',
      'Ingresa al Campus Poniente por el acceso principal de calle Cienfuegos.',
      'El acceso a Casa Jorge González Förster (Salas J) y al Centro Deportivo está justo al ingresar.',
    ],
    visualReference:
      'Es el edificio más cercano al cruce de Cienfuegos en Campus Poniente, junto al Centro Deportivo (cancha al fondo) y Comunitario.',
    estimatedMinutes: 4,
    routeImage: '/assets/aistudio/Salas_L_a8970712.png',
    mapPoint: { x: 160, y: 512 },
    keywords: ['salas j', 'centro deportivo', 'deporte', 'cancha', 'jorge gonzalez', '26', 'j'],
  },
  {
    id: 'RUT-08',
    destination: 'Salas D',
    shortName: 'Salas D',
    mapNumber: 'S/N',
    building: 'Casa Esperanza',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y avanza hacia el patio central.',
      'Sigue recto pasando el Casino Central (4) a tu derecha.',
      'A continuación pasarás dejando el Ágora (10) a tu izquierda.',
      'Dobla a tu derecha entre los bloques 7 y 8 para llegar a Casa Esperanza (Salas D).',
    ],
    visualReference:
      'Está casi frente al Ágora. A mano derecha verás un edificio blanco de tres pisos; avanza hacia el fondo entre los bloques 7 y 8.',
    estimatedMinutes: 3,
    routeImage: '/assets/aistudio/Salas_D_89b2c146.png',
    mapPoint: { x: 608, y: 463 },
    keywords: ['salas d', 'casa esperanza', 'esperanza', '7', '8', 'd'],
  },
  {
    id: 'RUT-09',
    destination: 'Biblioteca Central',
    shortName: 'Biblioteca Central',
    mapNumber: '3',
    building: 'Biblioteca Central',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y camina recto hacia el norte.',
      'Deja atrás el Edificio San Alberto Hurtado (1) y Casa Central (2) a tu mano derecha.',
      'Justo a continuación, a tu derecha, está el acceso a la Biblioteca Central (3).',
    ],
    visualReference:
      'Muy fácil de ubicar en el borde derecho del patio principal, justo antes del Casino Central (4).',
    estimatedMinutes: 2,
    routeImage: '/assets/aistudio/Biblioteca_central_bb5fbce5.png',
    mapPoint: { x: 519, y: 672 },
    keywords: ['biblioteca', 'biblioteca central', 'libros', 'estudio', '3'],
  },
  {
    id: 'RUT-10',
    destination: 'Casino Central',
    shortName: 'Casino Central',
    mapNumber: '4',
    building: 'Casino Central',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y camina derecho hacia el norte por el pasillo central.',
      'Pasa frente a Edificio 1, Casa Central (2) y Biblioteca Central (3) a tu derecha.',
      'Inmediatamente después de la Biblioteca encontrarás el Casino Central (4).',
    ],
    visualReference:
      'Está justo en la mitad derecha del Campus Central, frente a los patios y cerca del Espacio Vicente Huidobro (16).',
    estimatedMinutes: 2,
    routeImage: '/assets/aistudio/Casino_central_13f42ab2.png',
    mapPoint: { x: 500, y: 609 },
    keywords: ['casino', 'casino central', 'almuerzo', 'comida', 'cafeteria', '4'],
  },
  {
    id: 'RUT-11',
    destination: 'Aula Magna / Primeros Auxilios',
    shortName: 'Aula Magna · Primeros Auxilios',
    mapNumber: '14',
    building: 'Aula Magna',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y avanza recto por el patio central.',
      'Al llegar a la altura del Casino Central (4), sigue un poco más al norte.',
      'Verás el Ágora (10) en el centro del patio; justo a la izquierda del Ágora está el Aula Magna (14).',
    ],
    visualReference:
      'Punto muy reconocible al lado izquierdo del Ágora (10). Aquí también está la Sala de Primeros Auxilios y la Sala de Lactancia.',
    estimatedMinutes: 3,
    routeImage: '/assets/aistudio/Aula_Magna_Primeros_Auxilios_adbc03c0.png',
    mapPoint: { x: 361, y: 500 },
    keywords: ['aula magna', 'primeros auxilios', 'enfermeria', 'lactancia', '14'],
  },
  {
    id: 'RUT-12',
    destination: 'Casa de Estudiantes / Labs Comp.',
    shortName: 'Casa de Estudiantes · Labs Comp.',
    mapNumber: '17',
    building: 'Casa de Estudiantes',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: false,
    streetCrossed: null,
    steps: [
      'Ingresa por Entrada Alameda y avanza unos metros hasta el primer cruce interior.',
      'Gira a la izquierda pasando por detrás del Edificio Pedro Arrupe (18).',
      'Sigue hacia el borde izquierdo (lado Cienfuegos) hasta llegar a Casa de Estudiantes (17).',
    ],
    visualReference:
      'Queda en la esquina suroeste del Campus Central (sector Cienfuegos). Aquí están Trayectoria Estudiantil y Laboratorios de Computación. Pasarás al lado de la tienda Castaño y verás una pileta.',
    estimatedMinutes: 2,
    routeImage: '/assets/aistudio/Casa_Estudiantil_14fe8580.png',
    mapPoint: { x: 292, y: 726 },
    keywords: ['casa de estudiantes', 'casa estudiantil', 'labs', 'computacion', 'laboratorios', 'castaño', '17'],
  },
  {
    id: 'RUT-13',
    destination: 'Instituto de Música',
    shortName: 'Instituto de Música',
    mapNumber: '6',
    building: 'Casa Bernardo Havestadt SJ',
    sector: 'Campus Central',
    origin: 'Entrada Alameda (Salida Metro Los Héroes)',
    crossesStreet: true,
    streetCrossed: 'Almirante Barroso',
    steps: [
      'Desde Entrada Alameda (por fuera), camina hacia la derecha hasta la esquina de Almirante Barroso.',
      'Dobla a la izquierda (norte) por Almirante Barroso y camina media cuadra.',
      'Cruza la calle hacia la vereda oriente: frente a Casa Hernán Larraín (5) está Casa Bernardo Havestadt (6).',
    ],
    visualReference:
      'Para este edificio conviene caminar por la vereda exterior (Alameda hacia Almirante Barroso) y cruzar frente al número 5.',
    estimatedMinutes: 4,
    routeImage: '/assets/aistudio/Instituto_de_Musica_2d4b8019.png',
    mapPoint: { x: 667, y: 549 },
    keywords: ['musica', 'instituto de musica', 'bernardo havestadt', 'almirante barroso', '6'],
  },
];
