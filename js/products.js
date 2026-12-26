/**
 * Kanso Studio — Product Catalog Data
 * Single source of truth shared by index.html (catalog & quick view)
 * and product.html (dedicated product detail view).
 */

const KANSO_PRODUCTS = [
  {
    id: 'aurelia-table-lamp',
    name: 'Aurelia Table Lamp',
    category: 'lighting',
    categoryLabel: 'Lighting',
    price: 19990,
    badge: 'Bestseller',
    rating: 4.9,
    reviews: 84,
    image: 'assets/images/prod-lamp-01.jpg',
    finishes: [
      { name: 'Warm Chalk', hex: '#E8E2D6' },
      { name: 'Stone Grey', hex: '#B7B0A4' }
    ],
    shortDesc: 'Hand-finished ceramic base paired with a brushed brass stem and linen shade.',
    description:
      'Designed to soften evening light across living spaces and bedside tables, the Aurelia balances a sculptural matte stoneware base with an unbleached Belgian linen drum shade. The integrated rotary brass dimmer moves smoothly from warm reading glow to quiet ambient light.',
    specs: [
      { label: 'Dimensions', value: '34 cm H × 24 cm Ø' },
      { label: 'Light Source', value: '2700K Warm LED (dimmable, included)' },
      { label: 'Cord Length', value: '2.0 m braided linen cable' },
      { label: 'Weight', value: '2.1 kg' }
    ],
    materials:
      'Wheel-thrown stoneware ceramic in a matte chalk glaze, solid brushed brass hardware, and natural Belgian linen diffuser. Wipe clean with a dry microfiber cloth.'
  },
  {
    id: 'solis-desk-light',
    name: 'Solis Desk Light',
    category: 'lighting',
    categoryLabel: 'Lighting',
    price: 24990,
    badge: 'New',
    rating: 4.8,
    reviews: 42,
    image: 'assets/images/prod-lamp-02.jpg',
    finishes: [
      { name: 'Matte Obsidian', hex: '#232220' },
      { name: 'Anodized Silver', hex: '#C7C5C0' }
    ],
    shortDesc: 'Cantilevered architectural LED task lamp with a precision knurled brass dimmer.',
    description:
      'Engineered for focused desk work without glare or visual clutter. Solis pairs an ultra-slim anodized aluminum arm with high-CRI full-spectrum LEDs that render true color across paper, sketches, and screens. A weighted base keeps the profile grounded with effortless tilt adjustment.',
    specs: [
      { label: 'Dimensions', value: '46 cm H × 52 cm reach' },
      { label: 'Color Accuracy', value: 'CRI 97+, 2700K–4000K adjustable' },
      { label: 'Controls', value: 'Stepless knurled brass dimmer dial' },
      { label: 'Weight', value: '1.8 kg' }
    ],
    materials:
      'Bead-blasted 6061 recycled aluminum body, solid CNC-machined brass dial, and anti-glare polycarbonate optical diffuser.'
  },
  {
    id: 'luma-portable-lantern',
    name: 'Luma Portable Lantern',
    category: 'lighting',
    categoryLabel: 'Lighting',
    price: 13490,
    badge: '',
    rating: 4.7,
    reviews: 61,
    image: 'assets/images/prod-lamp-03.jpg',
    finishes: [
      { name: 'Dark Walnut', hex: '#4A3A2E' },
      { name: 'Natural Oak', hex: '#B89B7A' }
    ],
    shortDesc: 'Cordless opal glass lantern cradled in turned walnut for indoor and terrace evenings.',
    description:
      'Move calm ambient light from bookshelf to dining table to balcony. Luma houses a rechargeable 24-hour battery inside a mouth-blown frosted glass globe resting on a sculpted timber ring. Three touch-sensitive brightness levels adapt smoothly to any hour.',
    specs: [
      { label: 'Dimensions', value: '22 cm H × 16 cm Ø' },
      { label: 'Battery Life', value: 'Up to 24 hours (USB-C charging)' },
      { label: 'Brightness', value: '3 dimming stages, 2400K candle glow' },
      { label: 'Rating', value: 'IP44 splash-resistant' }
    ],
    materials:
      'Acid-etched opal borosilicate glass, FSC-certified solid American walnut base, and solid brass carry handle.'
  },
  {
    id: 'monolith-one-speaker',
    name: 'Monolith One Speaker',
    category: 'audio',
    categoryLabel: 'Audio & Tech',
    price: 34990,
    badge: 'Flagship',
    rating: 4.9,
    reviews: 128,
    image: 'assets/images/prod-audio-01.jpg',
    finishes: [
      { name: 'Oatmeal', hex: '#D8CFC2' },
      { name: 'Obsidian', hex: '#262523' },
      { name: 'Stone', hex: '#9D968B' }
    ],
    shortDesc: 'Room-filling wireless acoustic speaker wrapped in woven oatmeal textile.',
    description:
      'Monolith One delivers balanced, omnidirectional sound tuned for quiet rooms and open living spaces alike. Its cylindrical cabinet removes harsh standing waves, while a weighted brushed aluminum top dial offers satisfying tactile volume control without reaching for a phone.',
    specs: [
      { label: 'Dimensions', value: '28 cm H × 14 cm Ø' },
      { label: 'Connectivity', value: 'Wi-Fi, AirPlay 2, Bluetooth 5.3, AUX' },
      { label: 'Drivers', value: '1× 4" woofer, 2× 1" silk dome tweeters' },
      { label: 'Power', value: 'Class-D 90W bi-amplified' }
    ],
    materials:
      'Acoustically transparent Danish wool-blend fabric, anodized aluminum top ring, and recycled ABS resonance-damped enclosure.'
  },
  {
    id: 'quiet-over-ear-headphones',
    name: 'Quiet Over-Ear Headphones',
    category: 'audio',
    categoryLabel: 'Audio & Tech',
    price: 31990,
    badge: 'Bestseller',
    rating: 4.8,
    reviews: 97,
    image: 'assets/images/prod-audio-02.jpg',
    finishes: [
      { name: 'Champagne Silver', hex: '#CEC6B9' },
      { name: 'Charcoal', hex: '#2F2D2A' }
    ],
    shortDesc: 'Adaptive noise-cancelling headphones in brushed aluminum and soft taupe leather.',
    description:
      'Built for uninterrupted travel and studio focus, Quiet pairs custom 40 mm beryllium-coated drivers with subtle, pressure-free active noise cancellation. Breathable memory-foam cushions conform gently for long listening sessions without fatigue.',
    specs: [
      { label: 'Battery Life', value: '38 hours with ANC / 50 hours off' },
      { label: 'Drivers', value: '40 mm custom dynamic drivers' },
      { label: 'Charging', value: 'USB-C fast charge (15 min = 5 hrs)' },
      { label: 'Weight', value: '285 g' }
    ],
    materials:
      'Anodized brushed aluminum yokes, stainless steel hinge assembly, and supple responsibly sourced lambskin ear cushions.'
  },
  {
    id: 'tempo-analog-turntable',
    name: 'Tempo Analog Turntable',
    category: 'audio',
    categoryLabel: 'Audio & Tech',
    price: 44990,
    badge: '',
    rating: 4.9,
    reviews: 39,
    image: 'assets/images/prod-audio-03.jpg',
    finishes: [
      { name: 'Pale Oak', hex: '#CBB89D' },
      { name: 'Smoked Ash', hex: '#4B453F' }
    ],
    shortDesc: 'Belt-drive vinyl record player with a solid oak plinth and aluminum tonearm.',
    description:
      'A celebration of unhurried listening. Tempo features a resonance-isolated solid oak plinth, a precision-balanced matte aluminum platter, and a factory-aligned elliptical cartridge so you can set up and drop the needle in under five minutes.',
    specs: [
      { label: 'Dimensions', value: '42 cm W × 34 cm D × 11 cm H' },
      { label: 'Speeds', value: '33⅓ & 45 RPM electronic switching' },
      { label: 'Output', value: 'Built-in phono preamp + RCA line out' },
      { label: 'Weight', value: '5.6 kg' }
    ],
    materials:
      'Kiln-dried solid European oak plinth, powder-coated die-cast platter, and machined aluminum straight tonearm with brass counterweight.'
  },
  {
    id: 'vela-ceramic-vase',
    name: 'Vela Ceramic Vase',
    category: 'home',
    categoryLabel: 'Home Objects',
    price: 7990,
    badge: '',
    rating: 4.8,
    reviews: 53,
    image: 'assets/images/prod-home-01.jpg',
    finishes: [
      { name: 'Matte Chalk', hex: '#EAE5DC' },
      { name: 'Warm Clay', hex: '#B99A85' }
    ],
    shortDesc: 'Organic hand-thrown tall ribbed stoneware vase for single branches or dried stems.',
    description:
      'Each Vela vessel bears subtle variations from the potter’s wheel. Its tall, gently fluted silhouette anchors dining tables, shelves, or entry consoles—equally compelling holding a single olive branch or standing quietly on its own.',
    specs: [
      { label: 'Dimensions', value: '29 cm H × 12 cm Ø' },
      { label: 'Interior', value: 'Watertight clear matte glaze' },
      { label: 'Origin', value: 'Small-batch studio crafted' },
      { label: 'Weight', value: '1.1 kg' }
    ],
    materials:
      'High-fired speckled stoneware clay finished in an unglazed-feel satin chalk exterior and fully sealed watertight interior.'
  },
  {
    id: 'kuro-smoked-carafe',
    name: 'Kuro Smoked Carafe',
    category: 'home',
    categoryLabel: 'Home Objects',
    price: 6490,
    badge: 'New',
    rating: 4.7,
    reviews: 46,
    image: 'assets/images/prod-home-02.jpg',
    finishes: [
      { name: 'Smoked Grey', hex: '#6C6D6E' },
      { name: 'Clear Flint', hex: '#DCE0E1' }
    ],
    shortDesc: 'Mouth-blown borosilicate bedside water carafe with nested drinking tumbler.',
    description:
      'A thoughtful bedside and table essential. The Kuro carafe holds a generous 750 ml while its matching smoked tumbler nests seamlessly over the neck to keep water dust-free overnight. Dishwasher safe and remarkably light in hand.',
    specs: [
      { label: 'Capacity', value: '750 ml carafe / 220 ml tumbler' },
      { label: 'Dimensions', value: '21 cm H × 8.5 cm Ø' },
      { label: 'Care', value: 'Top-rack dishwasher safe' },
      { label: 'Weight', value: '340 g' }
    ],
    materials:
      'Hand-blown, lead-free smoked borosilicate glass engineered for thermal clarity and daily durability.'
  },
  {
    id: 'cedar-hinoki-candle',
    name: 'Cedar & Hinoki Candle',
    category: 'home',
    categoryLabel: 'Home Objects',
    price: 5290,
    badge: 'Bestseller',
    rating: 4.9,
    reviews: 152,
    image: 'assets/images/prod-home-03.jpg',
    finishes: [
      { name: 'Amber Glass', hex: '#6E4C32' }
    ],
    shortDesc: 'Hand-poured botanical soy wax candle with notes of Japanese cypress, cedar, and smoke.',
    description:
      'Inspired by quiet cedar bathhouses after rain. Our signature blend opens with crisp cypress leaf and bergamot, settling into warm Japanese hinoki wood, dry vetiver, and a whisper of mineral incense. Poured into reusable heavy amber apothecary glass.',
    specs: [
      { label: 'Volume', value: '260 g / 9.2 oz' },
      { label: 'Burn Time', value: 'Approx. 55–60 hours' },
      { label: 'Wick', value: 'Unbleached braided cotton' },
      { label: 'Notes', value: 'Hinoki, Atlas Cedar, Vetiver, Bergamot' }
    ],
    materials:
      '100% plant-derived soy and coconut wax blend, phthalate-free essential oil fragrance, UV-protective amber glass vessel, and brushed espresso lid.'
  },
  {
    id: 'forma-desk-organizer',
    name: 'Forma Desk Organizer',
    category: 'workspace',
    categoryLabel: 'Workspace',
    price: 9490,
    badge: '',
    rating: 4.8,
    reviews: 33,
    image: 'assets/images/prod-work-01.jpg',
    finishes: [
      { name: 'Light Travertine', hex: '#DDD4C5' },
      { name: 'Nero Marble', hex: '#2B2A29' }
    ],
    shortDesc: 'Solid carved travertine valet tray with milled recesses for daily desk tools.',
    description:
      'Bring quiet order to small essentials. Carved from a single block of natural porous travertine, Forma keeps pens, keys, earbuds, and eyeglasses grounded in softly chamfered compartments that age gracefully with daily use.',
    specs: [
      { label: 'Dimensions', value: '26 cm W × 12 cm D × 2.4 cm H' },
      { label: 'Backing', value: 'Recessed natural cork base pad' },
      { label: 'Compartments', value: '3 carved architectural wells' },
      { label: 'Weight', value: '1.3 kg' }
    ],
    materials:
      'Honed solid Italian travertine stone sealed with a matte invisible protector against water rings and ink. Each stone vein pattern is unique.'
  },
  {
    id: 'arc-laptop-stand',
    name: 'Arc Laptop Stand',
    category: 'workspace',
    categoryLabel: 'Workspace',
    price: 10990,
    badge: '',
    rating: 4.8,
    reviews: 58,
    image: 'assets/images/prod-work-03.jpg',
    finishes: [
      { name: 'Silver & Walnut', hex: '#A98A6C' },
      { name: 'Black & Oak', hex: '#2B2926' }
    ],
    shortDesc: 'Sculpted bent-aluminum and solid walnut stand engineered for ergonomic posture.',
    description:
      'Elevates your laptop screen by 14 cm to align naturally with eye level while keeping desk space open underneath for a compact keyboard. Continuous aluminum tension meets warm hand-oiled walnut rails lined with recessed felt.',
    specs: [
      { label: 'Dimensions', value: '24 cm W × 22 cm D × 14 cm H' },
      { label: 'Compatibility', value: 'Fits 12" to 16" laptops (up to 4 kg)' },
      { label: 'Cable Slot', value: 'Integrated rear pass-through' },
      { label: 'Weight', value: '890 g' }
    ],
    materials:
      '4 mm single-piece formed anodized aluminum, hand-oiled American walnut cradles, and protective merino wool felt contact strips.'
  }
];

const KANSO_CATEGORIES = [
  { id: 'all', label: 'All Objects', count: 11 },
  { id: 'lighting', label: 'Lighting', count: 3, desc: 'Warm, architectural illumination' },
  { id: 'audio', label: 'Audio & Tech', count: 3, desc: 'Tuned acoustics & calm hardware' },
  { id: 'home', label: 'Home Objects', count: 3, desc: 'Tactile glass, stone & scent' },
  { id: 'workspace', label: 'Workspace', count: 2, desc: 'Tools for focused daily work' }
];
