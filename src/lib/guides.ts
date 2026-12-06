// Sample guides. Places and coordinates are public; creators are fictional.
export type Lang = "pt" | "en";
export type Text = { pt: string; en: string };

export type Stop = {
  name: string;
  area: string;
  lat: number;
  lng: number;
  time: string;
  note: Text;
};

export type Day = { title: Text; stops: Stop[] };

export type Guide = {
  slug: string;
  title: Text;
  summary: Text;
  city: string;
  country: Text;
  creator: { name: string; handle: string; code: string };
  /** Price in BRL, null when free */
  price: number | null;
  /** Number of days readable without buying */
  freeDays: number;
  cover: { bg: string; ink: string };
  updated: string;
  days: Day[];
};

export const GUIDES: Guide[] = [
  {
    slug: "lisboa-fim-de-semana-devagar",
    title: { pt: "Um fim de semana devagar em Lisboa", en: "A Slow Weekend in Lisbon" },
    summary: {
      pt: "Dois dias a pé entre Alfama e Belém, com miradouros cedo e almoço sem pressa.",
      en: "Two days on foot between Alfama and Belém, early viewpoints and unhurried lunches.",
    },
    city: "Lisboa",
    country: { pt: "Portugal", en: "Portugal" },
    creator: { name: "Marina Couto", handle: "@marinacouto.viaja", code: "MARINA" },
    price: 19.9,
    freeDays: 1,
    cover: { bg: "#E9E2D3", ink: "#3B3427" },
    updated: "2026-11-21",
    days: [
      {
        title: { pt: "Alfama e o castelo", en: "Alfama and the castle" },
        stops: [
          {
            name: "Miradouro de Santa Luzia",
            area: "Alfama",
            lat: 38.7118,
            lng: -9.1302,
            time: "08:30",
            note: {
              pt: "Chegue antes das 9h: a luz bate nos telhados e ainda não tem fila de tuk-tuk.",
              en: "Arrive before 9am: the light hits the roofs and the tuk-tuk queue hasn't started.",
            },
          },
          {
            name: "Castelo de São Jorge",
            area: "Castelo",
            lat: 38.7139,
            lng: -9.1335,
            time: "10:00",
            note: {
              pt: "Compre o ingresso online; o passeio pelas muralhas leva uns 90 minutos.",
              en: "Buy the ticket online; the walk along the walls takes about 90 minutes.",
            },
          },
          {
            name: "Time Out Market",
            area: "Cais do Sodré",
            lat: 38.7069,
            lng: -9.1458,
            time: "13:00",
            note: {
              pt: "Almoço no balcão do fundo, longe das mesas centrais.",
              en: "Lunch at the back counters, away from the centre tables.",
            },
          },
        ],
      },
      {
        title: { pt: "Belém sem pressa", en: "Belém without the rush" },
        stops: [
          {
            name: "Mosteiro dos Jerónimos",
            area: "Belém",
            lat: 38.6979,
            lng: -9.2068,
            time: "09:30",
            note: {
              pt: "O claustro é a parte que vale o ingresso. Domingo de manhã é gratuito para residentes.",
              en: "The cloister is what the ticket is for. Free for residents on Sunday mornings.",
            },
          },
          {
            name: "Pastéis de Belém",
            area: "Belém",
            lat: 38.6975,
            lng: -9.2032,
            time: "11:30",
            note: {
              pt: "Ignore a fila da rua: entre e sente-se nas salas do fundo.",
              en: "Skip the street queue: walk in and sit in the back rooms.",
            },
          },
          {
            name: "LX Factory",
            area: "Alcântara",
            lat: 38.7036,
            lng: -9.1784,
            time: "16:00",
            note: {
              pt: "Livraria Ler Devagar e pôr do sol no terraço ao lado.",
              en: "Ler Devagar bookshop and sunset on the rooftop next door.",
            },
          },
        ],
      },
    ],
  },
  {
    slug: "madrid-em-tres-dias",
    title: { pt: "Madri em três dias", en: "Madrid in Three Days" },
    summary: {
      pt: "Museus de manhã, mercados à tarde e o Rastro no domingo. Roteiro testado em outubro.",
      en: "Museums in the morning, markets in the afternoon and El Rastro on Sunday. Tested in October.",
    },
    city: "Madrid",
    country: { pt: "Espanha", en: "Spain" },
    creator: { name: "Rafael Antunes", handle: "@rafa.antunes", code: "RAFA" },
    price: 29.9,
    freeDays: 1,
    cover: { bg: "#E6DDD6", ink: "#3A2C26" },
    updated: "2026-11-02",
    days: [
      {
        title: { pt: "Paseo del Arte", en: "Paseo del Arte" },
        stops: [
          {
            name: "Museo del Prado",
            area: "Retiro",
            lat: 40.4138,
            lng: -3.6921,
            time: "10:00",
            note: {
              pt: "Entrada grátis nas últimas duas horas, mas a fila começa uma hora antes.",
              en: "Free entry in the last two hours, but the queue starts an hour before.",
            },
          },
          {
            name: "Parque del Retiro",
            area: "Retiro",
            lat: 40.4153,
            lng: -3.6845,
            time: "13:30",
            note: {
              pt: "Palácio de Cristal e um barco no lago, se o dia estiver bom.",
              en: "Crystal Palace and a boat on the lake if the weather holds.",
            },
          },
          {
            name: "Plaza Mayor",
            area: "Centro",
            lat: 40.4155,
            lng: -3.7074,
            time: "18:00",
            note: {
              pt: "Passe pela praça, mas jante nas ruas laterais.",
              en: "Walk through the square, but eat in the side streets.",
            },
          },
        ],
      },
      {
        title: { pt: "Palácio e Malasaña", en: "Palace and Malasaña" },
        stops: [
          {
            name: "Palacio Real",
            area: "Centro",
            lat: 40.418,
            lng: -3.7143,
            time: "10:00",
            note: {
              pt: "Reserve o horário das 10h; a troca da guarda é na quarta-feira.",
              en: "Book the 10am slot; the changing of the guard is on Wednesday.",
            },
          },
          {
            name: "Templo de Debod",
            area: "Moncloa",
            lat: 40.424,
            lng: -3.7178,
            time: "12:30",
            note: { pt: "Melhor mirante gratuito da cidade.", en: "Best free viewpoint in the city." },
          },
          {
            name: "Malasaña",
            area: "Universidad",
            lat: 40.426,
            lng: -3.704,
            time: "20:00",
            note: { pt: "Três bares de vermute em duas quadras.", en: "Three vermouth bars within two blocks." },
          },
        ],
      },
      {
        title: { pt: "Domingo no Rastro", en: "Sunday at El Rastro" },
        stops: [
          {
            name: "El Rastro",
            area: "La Latina",
            lat: 40.4087,
            lng: -3.7074,
            time: "09:30",
            note: { pt: "Só aos domingos, até as 15h.", en: "Sundays only, until 3pm." },
          },
          {
            name: "Museo Reina Sofía",
            area: "Atocha",
            lat: 40.408,
            lng: -3.6946,
            time: "13:30",
            note: { pt: "Guernica fica no segundo andar, sala 206.", en: "Guernica is on the second floor, room 206." },
          },
          {
            name: "Chocolatería San Ginés",
            area: "Sol",
            lat: 40.4168,
            lng: -3.7066,
            time: "17:00",
            note: { pt: "Churros para fechar a viagem.", en: "Churros to close the trip." },
          },
        ],
      },
    ],
  },
  {
    slug: "rio-alem-de-copacabana",
    title: { pt: "Rio além de Copacabana", en: "Rio beyond Copacabana" },
    summary: {
      pt: "Santa Teresa, o centro histórico e o pôr do sol no Arpoador, num roteiro gratuito.",
      en: "Santa Teresa, the historic centre and sunset at Arpoador, in a free guide.",
    },
    city: "Rio de Janeiro",
    country: { pt: "Brasil", en: "Brazil" },
    creator: { name: "Júlia Prado", handle: "@juliaprado.rio", code: "JULIA" },
    price: null,
    freeDays: 2,
    cover: { bg: "#DDE5DF", ink: "#233229" },
    updated: "2026-11-28",
    days: [
      {
        title: { pt: "Centro e Santa Teresa", en: "Centro and Santa Teresa" },
        stops: [
          {
            name: "Confeitaria Colombo",
            area: "Centro",
            lat: -22.9055,
            lng: -43.1786,
            time: "09:00",
            note: { pt: "Café da manhã no salão de 1894.", en: "Breakfast in the 1894 hall." },
          },
          {
            name: "Escadaria Selarón",
            area: "Lapa",
            lat: -22.9153,
            lng: -43.1791,
            time: "11:00",
            note: { pt: "Suba até o topo; as fotos ficam melhores de cima.", en: "Climb to the top; photos are better from above." },
          },
          {
            name: "Santa Teresa",
            area: "Santa Teresa",
            lat: -22.9214,
            lng: -43.1867,
            time: "13:00",
            note: { pt: "Bonde até o Largo do Guimarães e almoço no Bar do Mineiro.", en: "Tram to Largo do Guimarães and lunch at Bar do Mineiro." },
          },
        ],
      },
      {
        title: { pt: "Zona Sul sem praia lotada", en: "Zona Sul without the crowds" },
        stops: [
          {
            name: "Jardim Botânico",
            area: "Jardim Botânico",
            lat: -22.9672,
            lng: -43.2246,
            time: "08:30",
            note: { pt: "Abre às 8h; a aleia das palmeiras fica vazia até as 10h.", en: "Opens at 8am; the palm avenue is empty until 10." },
          },
          {
            name: "Parque Lage",
            area: "Jardim Botânico",
            lat: -22.9599,
            lng: -43.2116,
            time: "11:00",
            note: { pt: "Café no pátio do palacete.", en: "Coffee in the mansion courtyard." },
          },
          {
            name: "Pedra do Arpoador",
            area: "Ipanema",
            lat: -22.9893,
            lng: -43.1925,
            time: "17:15",
            note: { pt: "Chegue 30 minutos antes do pôr do sol.", en: "Arrive 30 minutes before sunset." },
          },
        ],
      },
    ],
  },
];

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);

export const formatPrice = (price: number | null, lang: Lang) =>
  price === null
    ? lang === "pt"
      ? "Gratuito"
      : "Free"
    : new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-US", { style: "currency", currency: "BRL" }).format(price);

export const stopCount = (g: Guide) => g.days.reduce((n, d) => n + d.stops.length, 0);
