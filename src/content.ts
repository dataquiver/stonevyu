/** All copy and image choices for the site. Change text or photos here. */

export const site = {
  name: 'StoneVyu',
  /**
   * StoneVyu is a concept brand. Add a real address to have the enquiry form
   * open the visitor's mail app; while empty, the form offers a copy instead.
   */
  enquiryEmail: '',
}

export const nav = [
  { id: 'collections', label: 'Collections' },
  { id: 'marble', label: 'Marble' },
  { id: 'spaces', label: 'Spaces' },
  { id: 'journey', label: 'Journey' },
  { id: 'projects', label: 'Projects' },
]

/** Lines that accompany the stone-to-room scene, with the share of it they span. */
export const roomNotes = [
  { from: 0.24, to: 0.38, text: 'The slab lies down and becomes the floor.' },
  { from: 0.4, to: 0.52, text: 'The veins carry on up the walls.' },
  { from: 0.54, to: 0.66, text: 'Daylight finds the polish.' },
  { from: 0.68, to: 0.82, text: 'Furniture, light, and a room to live in.' },
]

export interface Collection {
  id: string
  name: string
  image: string
  texture: string
  alt: string
  focus?: string
  short: string
  detail: string
  suits: string[]
  finishes: string[]
}

export const collections: Collection[] = [
  {
    id: 'natural-marble',
    name: 'Natural Marble',
    image: 'bathrooms/veined-marble-bath',
    texture: 'marble/white-marble-grey-veins',
    alt: 'Bathroom lined floor to ceiling in white marble with violet-grey veins',
    short: 'Quarried in blocks, sawn into slabs, and never the same twice.',
    detail:
      'Marble is limestone changed by heat and pressure. The veins are minerals that travelled through it on the way. We match slabs by eye, so a wall reads as one drawing instead of many tiles.',
    suits: ['Floors', 'Feature walls', 'Bathrooms', 'Tabletops'],
    finishes: ['Polished', 'Honed', 'Brushed'],
  },
  {
    id: 'vitrified-tiles',
    name: 'Vitrified Tiles',
    image: 'interiors/gloss-tiled-hall',
    texture: 'tiles/warm-beige-stone-tile',
    alt: 'Large hall with a high-gloss pale tiled floor reflecting the chandelier',
    short: 'Fired until glassy, for bright floors that take daily traffic.',
    detail:
      'Clay and silica fused at high temperature leave a dense body that absorbs very little water. A practical way to bring the light of polished stone to a busy family floor.',
    suits: ['Living rooms', 'Hallways', 'Retail floors'],
    finishes: ['High gloss', 'Satin', 'Matt'],
  },
  {
    id: 'ceramic-tiles',
    name: 'Ceramic Tiles',
    image: 'tiles/glazed-ceramic-facade',
    texture: 'tiles/ceramic-mosaic-pattern',
    alt: 'Glazed ceramic tiles in bands of cream, grey and navy',
    short: 'Glaze, colour and rhythm, one small piece at a time.',
    detail:
      'Ceramic holds colour better than any other surface we carry. Use it for a band, a splashback or a whole elevation, and let the grout line do part of the drawing.',
    suits: ['Kitchens', 'Splashbacks', 'Facades'],
    finishes: ['Gloss glaze', 'Matt glaze', 'Hand-finished'],
  },
  {
    id: 'granite',
    name: 'Granite',
    image: 'quarries/granite-quarry-face',
    texture: 'marble/speckled-granite',
    alt: 'Stepped working face of a granite quarry seen from above',
    short: 'Cooled slowly, deep underground. Made to be used hard.',
    detail:
      'Granite crystallised from molten rock, which is why its pattern is grain and not vein. It shrugs off heat, knives and weather, so it belongs where the work happens.',
    suits: ['Worktops', 'Steps', 'Terraces', 'Cladding'],
    finishes: ['Polished', 'Leathered', 'Flamed'],
  },
  {
    id: 'onyx',
    name: 'Onyx',
    image: 'interiors/backlit-onyx-wall',
    texture: 'marble/honey-banded-stone',
    alt: 'Double-height wall of banded onyx glowing from behind',
    focus: '80% 50%',
    short: 'Stone that lets light through. Best seen lit from behind.',
    detail:
      'Banded, translucent and theatrical. Backlit onyx turns a wall into a lamp, so we plan the lighting with the slab from the first sketch.',
    suits: ['Feature walls', 'Bars', 'Reception desks'],
    finishes: ['Polished', 'Backlit panel'],
  },
  {
    id: 'porcelain-slabs',
    name: 'Porcelain Slabs',
    image: 'bathrooms/large-format-slab-bathroom',
    texture: 'marble/fine-veined-white',
    alt: 'Long bathroom clad in large slabs with fine gold and grey veining',
    short: 'The marble look in large, light sheets with few joints.',
    detail:
      'Thin, large-format sheets that run from floor to ceiling with hardly a joint. They ask for no sealing, which suits wet rooms and kitchens.',
    suits: ['Wet rooms', 'Worktops', 'Wall cladding'],
    finishes: ['Polished', 'Silk', 'Matt'],
  },
  {
    id: 'wall-tiles',
    name: 'Luxury Wall Tiles',
    image: 'tiles/hexagon-wall-lamplight',
    texture: 'tiles/lit-stone-wall-panels',
    alt: 'Copper-toned hexagonal wall tiles under a single lamp',
    short: 'Relief, shape and shadow for walls that change with the hour.',
    detail:
      'Hexagons, ribs and panels that need a raking light to come alive. We suggest seeing them beside the lamp you plan to use.',
    suits: ['Dining rooms', 'Bedrooms', 'Bars', 'Lobbies'],
    finishes: ['Metallic glaze', 'Relief', 'Lit panel'],
  },
]

export interface Marble {
  name: string
  image: string
  note: string
  /** Page colour behind the stone, and the text colour that goes with it. */
  ground: string
  ink: string
}

export const marbles: Marble[] = [
  {
    name: 'Bianco',
    image: 'marble/bold-grey-vein-white',
    note: 'White ground, bold grey veins. The Carrara temperament, with the volume up.',
    ground: '#211E1A',
    ink: '#F4F0E9',
  },
  {
    name: 'Viola',
    image: 'marble/violet-breccia',
    note: 'A breccia: broken stone, healed with violet and wine. Made for one brave wall.',
    ground: '#3D2C33',
    ink: '#F4F0E9',
  },
  {
    name: 'Nero',
    image: 'marble/black-white-gold-vein',
    note: 'Black in the Marquina manner, crossed by white lightning and threads of gold.',
    ground: '#C6A477',
    ink: '#171512',
  },
  {
    name: 'Miele',
    image: 'marble/honey-onyx',
    note: 'Honey bands laid down by slow water. Warm by day, glowing when lit from behind.',
    ground: '#4A2F1D',
    ink: '#F4F0E9',
  },
  {
    name: 'Grigio',
    image: 'marble/grey-gold-fracture',
    note: 'Calm grey, split by ivory and ochre. It sits easily beside oak and brass.',
    ground: '#D8C5AA',
    ink: '#171512',
  },
  {
    name: 'Fiume',
    image: 'marble/white-black-river',
    note: 'A black river through a white field. Two slabs opened like a book make a landscape.',
    ground: '#39423F',
    ink: '#F4F0E9',
  },
]

export interface Space {
  name: string
  image: string
  alt: string
  focus: [number, number]
  text: string
}

export const spaces: Space[] = [
  {
    name: 'Living Room',
    image: 'interiors/polished-floor-living-room',
    alt: 'White living room with a polished marble-look floor and a charcoal sofa',
    focus: [0.5, 0.42],
    text: 'One pale floor, wall to wall, does more for a room than another window.',
  },
  {
    name: 'Kitchen',
    image: 'kitchens/walnut-marble-island',
    alt: 'Walnut kitchen with a wide white island veined in gold',
    focus: [0.6, 0.4],
    text: 'An island cut from a single slab, so the vein runs over the edge and down.',
  },
  {
    name: 'Bathroom',
    image: 'bathrooms/bookmatched-stone-bathroom',
    alt: 'Bathroom with a bookmatched wall of brown and grey stone',
    focus: [0.42, 0.5],
    text: 'Two slabs opened like a book. The wall becomes the only picture you need.',
  },
  {
    name: 'Commercial Spaces',
    image: 'projects/hotel-lobby-inlaid-floor',
    alt: 'Hotel lobby with marble columns and an inlaid polished floor',
    focus: [0.5, 0.4],
    text: 'Floors that greet thousands of guests and still hold the light at midnight.',
  },
]

export interface Reason {
  title: string
  text: string
  image: string
  alt: string
  icon: 'layers' | 'pair' | 'compass' | 'route'
  count: number
  unit: string
}

/** The counts are facts about this site, not business claims. */
export const reasons: Reason[] = [
  {
    title: 'Exceptional Quality',
    text: 'Every slab is judged on its face, its back and its edge before it carries our name.',
    image: 'marble/dark-slab-edges',
    alt: 'Edges of dark, finely figured stone slabs',
    icon: 'layers',
    count: 3,
    unit: 'sides checked on every slab',
  },
  {
    title: 'Exclusive Collections',
    text: 'From quarry marble to metallic wall tiles, chosen as families that work together.',
    image: 'tiles/two-samples-in-hand',
    alt: 'Two hands comparing a black and a white marble tile',
    icon: 'pair',
    count: 7,
    unit: 'collections to compare',
  },
  {
    title: 'Expert Consultation',
    text: 'Bring a plan or a photo. We talk through light, use and upkeep before we talk stone.',
    image: 'tiles/stone-sample-board',
    alt: 'Consultant presenting a board of stone samples',
    icon: 'compass',
    count: 4,
    unit: 'kinds of space we plan for',
  },
  {
    title: 'Trusted Delivery',
    text: 'Numbered, wrapped and racked upright, then laid in the order you approved.',
    image: 'manufacturing/slab-warehouse',
    alt: 'Warehouse filled with stacks of stone slabs',
    icon: 'route',
    count: 6,
    unit: 'steps from quarry to floor',
  },
]

export interface Stage {
  name: string
  text: string
  alt: string
  /** Which part of the screen the picture takes up on wide screens. */
  frame: 'full' | 'right' | 'left' | 'wide'
  image?: string
  focus?: string
  sequence?: { folder: string; frames: number }
}

export const journey: Stage[] = [
  {
    name: 'Formation',
    text: 'It starts as sediment on a sea floor. Heat, weight and an unreasonable amount of time do the rest.',
    alt: 'Natural wall of diagonal grey and white marble',
    frame: 'full',
    image: 'quarries/striated-marble-wall',
  },
  {
    name: 'Quarrying',
    text: 'Blocks are freed along the natural bed of the stone, bench by bench, from the top down.',
    alt: 'Aerial view moving along the cut benches of a marble quarry',
    frame: 'full',
    sequence: { folder: 'videos/quarry-aerial', frames: 60 },
  },
  {
    name: 'Cutting',
    text: 'A bridge saw turns the block into slabs. Now the vein is seen for the first time.',
    alt: 'Bridge saw above a stone slab in a workshop',
    frame: 'wide',
    image: 'manufacturing/bridge-saw',
  },
  {
    name: 'Finishing',
    text: 'Wet the face and the colour wakes up. Polishing makes that moment permanent.',
    alt: 'Worker hosing down the face of a large marble slab',
    frame: 'right',
    sequence: { folder: 'videos/slab-washing', frames: 48 },
  },
  {
    name: 'Transport',
    text: 'Tonnes of stone, moved like glass. Each block travels with its number and its place in the plan.',
    alt: 'Marble blocks being loaded onto a truck at the quarry',
    frame: 'left',
    sequence: { folder: 'videos/block-to-truck', frames: 40 },
  },
  {
    name: 'Installation',
    text: 'The last few millimetres are done by hand. Then the floor is yours.',
    alt: 'Tiler in a hard hat setting large floor tiles',
    frame: 'wide',
    image: 'manufacturing/tiler-setting-floor',
    focus: '70% 50%',
  },
]

export interface Project {
  title: string
  kind: string
  image: string
  alt: string
  text: string
  portrait?: boolean
}

/** Real buildings photographed by others: shown as references, never as StoneVyu's own work. */
export const projects: Project[] = [
  {
    title: 'Stair hall in grey marble',
    kind: 'Luxury residence',
    image: 'projects/residence-stone-stair-hall',
    alt: 'Residence stair hall with marble walls, marble floor and a dark timber ceiling',
    text: 'Vein running from floor to wall under a dark timber ceiling.',
    portrait: true,
  },
  {
    title: 'Concrete, glass and lamplight',
    kind: 'Villa',
    image: 'projects/villa-at-dusk',
    alt: 'Modern villa glowing at dusk behind a lawn',
    text: 'A long terrace where the same stone could run from inside to out.',
  },
  {
    title: 'A corridor in three colours',
    kind: 'Hotel',
    image: 'projects/hotel-geometric-floor',
    alt: 'Hotel hall with a geometric floor in white, black and red-brown marble',
    text: 'Three marbles cut to one shape make a floor you follow without thinking.',
  },
  {
    title: 'Star inlay lobby',
    kind: 'Commercial building',
    image: 'projects/lobby-star-inlay',
    alt: 'Office lobby with a star pattern of marble and brass in the floor',
    text: 'Brown stone and white marble meeting in waterjet curves.',
    portrait: true,
  },
  {
    title: 'Gold vein, warm timber',
    kind: 'Designer interior',
    image: 'projects/designer-living-room',
    alt: 'Living room with gold-veined marble panels and lit shelving',
    text: 'Two slabs framed in brass behind the television, and little else.',
  },
  {
    title: 'White island, black floor',
    kind: 'Private kitchen',
    image: 'kitchens/black-marble-floor-kitchen',
    alt: 'Kitchen with a white island on a black marble floor',
    text: 'The dark floor lets a long white counter float.',
    portrait: true,
  },
]
