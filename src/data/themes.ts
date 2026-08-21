export type WordTheme = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  free: boolean;
  words: string[];
};

export const THEMES: WordTheme[] = [
  {
    id: 'animals',
    name: 'Animals',
    emoji: '🐶',
    color: '#FF9F43',
    free: true,
    words: [
      'CAT', 'DOG', 'BIRD', 'FISH', 'TIGER', 'LION', 'BEAR', 'WOLF', 'FOX',
      'DEER', 'GOAT', 'SHEEP', 'HORSE', 'ZEBRA', 'PANDA', 'KOALA', 'CAMEL',
      'MOUSE', 'RABBIT', 'MONKEY', 'DONKEY', 'TURTLE', 'PARROT', 'FALCON',
      'EAGLE', 'OWL', 'SNAKE', 'FROG', 'CRAB', 'DUCK', 'SWAN', 'CROW',
      'MOOSE', 'BISON', 'OTTER', 'SKUNK', 'LLAMA', 'HYENA', 'LEMUR', 'SLOTH',
      'GIRAFFE', 'LEOPARD', 'CHEETAH', 'GORILLA', 'RACCOON', 'HAMSTER',
      'ELEPHANT', 'KANGAROO', 'HEDGEHOG', 'SQUIRREL', 'ANT', 'BEE', 'BAT',
      'PIG', 'COW', 'HEN', 'RAT', 'ELK', 'YAK', 'SEAL',
    ],
  },
  {
    id: 'fruits',
    name: 'Fruits',
    emoji: '🍎',
    color: '#FF6B6B',
    free: true,
    words: [
      'APPLE', 'MANGO', 'GRAPE', 'LEMON', 'PEACH', 'GUAVA', 'MELON', 'BERRY',
      'CHERRY', 'BANANA', 'ORANGE', 'PAPAYA', 'LYCHEE', 'RAISIN', 'TOMATO',
      'APRICOT', 'AVOCADO', 'COCONUT', 'KIWI', 'PLUM', 'PEAR', 'FIG', 'DATE',
      'LIME', 'OLIVE', 'PRUNE', 'CURRANT', 'SAPOTA', 'JAMUN', 'CUSTARD',
      'PINEAPPLE', 'JACKFRUIT', 'MULBERRY', 'BLUEBERRY', 'CRANBERRY',
      'RASPBERRY', 'TANGERINE', 'POMELO', 'DURIAN', 'LONGAN', 'QUINCE',
      'STARFRUIT', 'DRAGONFRUIT', 'PERSIMMON', 'NECTARINE', 'GRAPEFRUIT',
    ],
  },
  {
    id: 'sports',
    name: 'Sports',
    emoji: '⚽',
    color: '#54A0FF',
    free: true,
    words: [
      'CRICKET', 'SOCCER', 'TENNIS', 'HOCKEY', 'BOXING', 'SKIING', 'ROWING',
      'KABADDI', 'ARCHERY', 'CYCLING', 'FENCING', 'BOWLING', 'CURLING',
      'GOLF', 'JUDO', 'POLO', 'SURF', 'DIVE', 'RACE', 'YOGA', 'CHESS',
      'RUGBY', 'KARATE', 'SPRINT', 'SQUASH', 'SKATING', 'RUNNING', 'JAVELIN',
      'BADMINTON', 'BASEBALL', 'FOOTBALL', 'HANDBALL', 'SWIMMING',
      'WRESTLING', 'MARATHON', 'GYMNASTICS', 'VOLLEYBALL', 'BASKETBALL',
      'SHOOTING', 'CLIMBING', 'SAILING', 'DISCUS', 'HURDLES', 'RELAY',
    ],
  },
  {
    id: 'countries',
    name: 'Countries',
    emoji: '🌍',
    color: '#2EE59D',
    free: true,
    words: [
      'INDIA', 'CHINA', 'JAPAN', 'SPAIN', 'ITALY', 'EGYPT', 'KENYA', 'CHILE',
      'PERU', 'CUBA', 'IRAN', 'IRAQ', 'FIJI', 'CHAD', 'MALI', 'OMAN',
      'QATAR', 'NEPAL', 'GHANA', 'SYRIA', 'YEMEN', 'LIBYA', 'HAITI',
      'FRANCE', 'BRAZIL', 'CANADA', 'MEXICO', 'RUSSIA', 'TURKEY', 'GREECE',
      'POLAND', 'NORWAY', 'SWEDEN', 'KUWAIT', 'ISRAEL', 'JORDAN', 'UGANDA',
      'ZAMBIA', 'ANGOLA', 'BHUTAN', 'GERMANY', 'ENGLAND', 'IRELAND',
      'FINLAND', 'AUSTRIA', 'BELGIUM', 'VIETNAM', 'MOROCCO', 'NIGERIA',
      'PORTUGAL', 'THAILAND', 'PAKISTAN', 'MALAYSIA', 'AUSTRALIA',
      'ARGENTINA', 'INDONESIA', 'SINGAPORE',
    ],
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    emoji: '🚗',
    color: '#A29BFE',
    free: false,
    words: [
      'CAR', 'BUS', 'VAN', 'JEEP', 'TAXI', 'BIKE', 'SHIP', 'BOAT', 'TRAM',
      'SLED', 'CANOE', 'YACHT', 'TRUCK', 'TRAIN', 'PLANE', 'FERRY', 'WAGON',
      'CYCLE', 'SCOOTER', 'ROCKET', 'GLIDER', 'TANKER', 'TRACTOR',
      'TROLLEY', 'BALLOON', 'AIRSHIP', 'MINIVAN', 'RICKSHAW', 'MONORAIL',
      'SAILBOAT', 'SUBMARINE', 'HELICOPTER', 'MOTORBIKE', 'AMBULANCE',
      'BULLDOZER', 'FORKLIFT', 'CARAVAN', 'GONDOLA', 'KAYAK', 'BARGE',
      'METRO', 'LORRY', 'SEDAN', 'COUPE', 'CRUISER',
    ],
  },
  {
    id: 'food',
    name: 'Food',
    emoji: '🍕',
    color: '#FECA57',
    free: false,
    words: [
      'PIZZA', 'PASTA', 'BREAD', 'SALAD', 'CURRY', 'SOUP', 'RICE', 'TACO',
      'CAKE', 'PIE', 'BURGER', 'NOODLE', 'PANEER', 'SAMOSA', 'PAKORA',
      'BIRYANI', 'PARATHA', 'DOSA', 'IDLI', 'NAAN', 'KEBAB', 'MOMO',
      'WAFFLE', 'MUFFIN', 'DONUT', 'BAGEL', 'CHEESE', 'BUTTER', 'YOGURT',
      'HONEY', 'JELLY', 'CANDY', 'FUDGE', 'TOAST', 'CREPE', 'SUSHI',
      'RAMEN', 'STEAK', 'BACON', 'OMELET', 'PANCAKE', 'LASAGNA', 'BROWNIE',
      'PUDDING', 'CUPCAKE', 'PRETZEL', 'POPCORN', 'SANDWICH', 'DUMPLING',
      'CHOCOLATE', 'CROISSANT',
    ],
  },
  {
    id: 'movies',
    name: 'Movies',
    emoji: '🎬',
    color: '#F368E0',
    free: false,
    words: [
      'ACTOR', 'SCENE', 'DRAMA', 'STAGE', 'SCRIPT', 'CAMERA', 'ACTION',
      'COMEDY', 'THRILLER', 'HORROR', 'SEQUEL', 'STUDIO', 'SCREEN',
      'TICKET', 'POSTER', 'CINEMA', 'DIRECTOR', 'PRODUCER', 'TRAILER',
      'MUSICAL', 'FANTASY', 'MYSTERY', 'ROMANCE', 'WESTERN', 'ANIMATION',
      'DIALOGUE', 'COSTUME', 'MAKEUP', 'EDITING', 'CASTING', 'PREMIERE',
      'AWARD', 'OSCAR', 'GENRE', 'PLOT', 'HERO', 'VILLAIN', 'STUNT',
      'CAMEO', 'REEL', 'CLAPPER', 'SPOTLIGHT', 'AUDITION', 'FLASHBACK',
      'SOUNDTRACK', 'BLOCKBUSTER',
    ],
  },
  {
    id: 'space',
    name: 'Space',
    emoji: '🚀',
    color: '#00D2D3',
    free: false,
    words: [
      'STAR', 'MOON', 'MARS', 'SUN', 'VENUS', 'PLUTO', 'EARTH', 'COMET',
      'ORBIT', 'SPACE', 'ALIEN', 'ROVER', 'SATURN', 'METEOR', 'ROCKET',
      'GALAXY', 'PLANET', 'COSMOS', 'NEBULA', 'LAUNCH', 'JUPITER',
      'NEPTUNE', 'MERCURY', 'URANUS', 'ECLIPSE', 'GRAVITY', 'STATION',
      'SATELLITE', 'ASTEROID', 'TELESCOPE', 'ASTRONAUT', 'SPACESUIT',
      'UNIVERSE', 'BLACKHOLE', 'STARDUST', 'SUPERNOVA', 'LIGHTYEAR',
      'CRATER', 'LANDER', 'CAPSULE', 'MODULE', 'PROBE', 'FLARE', 'QUASAR',
    ],
  },
  {
    id: 'history',
    name: 'History',
    emoji: '🏰',
    color: '#E77F67',
    free: false,
    words: [
      'KING', 'QUEEN', 'CROWN', 'SWORD', 'CASTLE', 'KNIGHT', 'EMPIRE',
      'THRONE', 'TEMPLE', 'PALACE', 'DYNASTY', 'EMPEROR', 'PHARAOH',
      'PYRAMID', 'WARRIOR', 'ANCIENT', 'MEDIEVAL', 'MONUMENT', 'ARTIFACT',
      'KINGDOM', 'FORTRESS', 'CRUSADE', 'VIKING', 'SAMURAI', 'GLADIATOR',
      'SCROLL', 'ARMOR', 'SHIELD', 'ARROW', 'SPEAR', 'CHARIOT', 'COLONY',
      'TREATY', 'LEGEND', 'RELIC', 'TOMB', 'MUMMY', 'RUINS', 'BATTLE',
      'SIEGE', 'NOBLE', 'PEASANT', 'MERCHANT', 'EXPLORER', 'REVOLUTION',
    ],
  },
  {
    id: 'ocean',
    name: 'Ocean',
    emoji: '🌊',
    color: '#7ED6DF',
    free: false,
    words: [
      'WAVE', 'REEF', 'TIDE', 'KELP', 'CORAL', 'SHARK', 'WHALE', 'SQUID',
      'PEARL', 'SHELL', 'BEACH', 'SHORE', 'DOLPHIN', 'OCTOPUS', 'JELLYFISH',
      'STARFISH', 'SEAHORSE', 'PLANKTON', 'LOBSTER', 'OYSTER', 'MUSSEL',
      'URCHIN', 'WALRUS', 'STINGRAY', 'ANEMONE', 'CURRENT', 'LAGOON',
      'ISLAND', 'SAILOR', 'ANCHOR', 'HARBOR', 'MARINA', 'SEAWEED',
      'TSUNAMI', 'ABYSS', 'DEPTH', 'DIVER', 'SONAR', 'BUOY', 'FOAM',
      'SALT', 'SAND', 'CLIFF', 'Cove', 'TRENCH', 'SEAGULL', 'PELICAN',
    ].map(w => w.toUpperCase()),
  },
];

export function getTheme(id: string): WordTheme {
  const t = THEMES.find(x => x.id === id);
  if (!t) throw new Error(`Unknown theme: ${id}`);
  return t;
}

// Daily puzzles mix words from every theme.
export function getDailyPool(): string[] {
  const pool = new Set<string>();
  for (const t of THEMES) {
    for (const w of t.words) pool.add(w);
  }
  return [...pool];
}
