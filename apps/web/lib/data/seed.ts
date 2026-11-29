import 'server-only'
import type { Category, Product } from '@crumbini/core'

/**
 * Seed catalogue used by the mock catalog service.
 * Prices are in paise (₹1 = 100).
 */

export const categories: Category[] = [
  { id: 'cupcakes', name: 'Cupcakes', blurb: 'Tiny cakes, big swirls', art: 'treat', tone: 'pink' },
  { id: 'cookies', name: 'Cookies', blurb: 'Gooey middles, crisp edges', art: 'munch', tone: 'checker' },
  { id: 'cakes', name: 'Cakes', blurb: 'Layers for every life event', art: 'cupcake', tone: 'cocoa' },
  { id: 'pastries', name: 'Pastries', blurb: 'Buttery, flaky, golden', art: 'kiss', tone: 'pink' },
  { id: 'brownies', name: 'Brownies', blurb: 'Fudgy squares of joy', art: 'shades', tone: 'rose' },
  { id: 'donuts', name: 'Donuts', blurb: 'Glazed, filled & sprinkled', art: 'wink', tone: 'checker' },
]

const cakeSizes = {
  id: 'size',
  name: 'Size',
  choices: [
    { id: '500g', label: '½ kg', priceDelta: 0 },
    { id: '1kg', label: '1 kg', priceDelta: 55000 },
    { id: '2kg', label: '2 kg', priceDelta: 140000 },
  ],
}

const boxOf = (base: number) => ({
  id: 'box',
  name: 'Box',
  choices: [
    { id: '1', label: 'Single', priceDelta: 0 },
    { id: '4', label: 'Box of 4', priceDelta: base * 3 - Math.round(base * 0.3) },
    { id: '6', label: 'Box of 6', priceDelta: base * 5 - Math.round(base * 0.6) },
  ],
})

export const products: Product[] = [
  {
    id: 'p1', slug: 'strawberry-cloud-cupcake', name: 'Strawberry Cloud Cupcake', category: 'cupcakes',
    price: 12900, art: 'treat', tone: 'pink',
    shortDescription: 'Vanilla sponge, real strawberry buttercream.',
    description: 'A pillowy vanilla bean sponge crowned with a tall swirl of fresh strawberry buttercream and a glossy cherry on top. Our most-hugged cupcake.',
    rating: 4.9, reviews: 812, tags: ['fruity', 'bestseller'], allergens: ['gluten', 'dairy', 'egg'], weight: '90 g',
    isBestseller: true, inStock: true, options: [boxOf(12900)],
  },
  {
    id: 'p2', slug: 'midnight-choco-cupcake', name: 'Midnight Choco Cupcake', category: 'cupcakes',
    price: 13900, art: 'laugh', tone: 'pink',
    shortDescription: 'Dark chocolate sponge, ganache heart.',
    description: 'Deep cocoa sponge with a molten ganache centre and whipped chocolate frosting. For 2am cravings and big feelings.',
    rating: 4.8, reviews: 540, tags: ['chocolate'], allergens: ['gluten', 'dairy', 'egg'], weight: '95 g',
    inStock: true, options: [boxOf(13900)],
  },
  {
    id: 'p3', slug: 'brown-butter-choc-chip', name: 'Brown Butter Choc Chip', category: 'cookies',
    price: 9900, art: 'munch', tone: 'checker',
    shortDescription: 'Crispy edge, gooey centre, sea salt.',
    description: 'Nutty brown butter dough loaded with two kinds of chocolate and finished with flaky sea salt. Crunchy outside, gooey inside, gone in seconds.',
    rating: 4.9, reviews: 1204, tags: ['chocolate', 'bestseller'], allergens: ['gluten', 'dairy', 'egg'], weight: '110 g',
    isBestseller: true, inStock: true, options: [boxOf(9900)],
  },
  {
    id: 'p4', slug: 'red-velvet-crinkle', name: 'Red Velvet Crinkle', category: 'cookies',
    price: 9900, art: 'kiss', tone: 'rose',
    shortDescription: 'Soft crinkle cookie with cream cheese chips.',
    description: 'A soft, fudgy red velvet cookie rolled in powdered sugar and studded with tangy cream cheese chips.',
    rating: 4.7, reviews: 388, tags: ['eggless'], allergens: ['gluten', 'dairy'], weight: '100 g',
    isNew: true, isEggless: true, inStock: true, options: [boxOf(9900)],
  },
  {
    id: 'p5', slug: 'pink-party-layer-cake', name: 'Pink Party Layer Cake', category: 'cakes',
    price: 89900, art: 'cupcake', tone: 'pink',
    shortDescription: 'Raspberry, vanilla & a whole lot of sprinkles.',
    description: 'Three layers of vanilla sponge sandwiched with raspberry jam and silky buttercream, wrapped in pink and showered with sprinkles. Celebrations, sorted.',
    rating: 4.9, reviews: 302, tags: ['celebration', 'bestseller'], allergens: ['gluten', 'dairy', 'egg'], weight: '½ kg',
    isBestseller: true, inStock: true, options: [cakeSizes],
  },
  {
    id: 'p6', slug: 'biscoff-dream-cake', name: 'Biscoff Dream Cake', category: 'cakes',
    price: 99900, art: 'shades', tone: 'checker',
    shortDescription: 'Spiced cookie butter, caramel drip.',
    description: 'Brown sugar sponge layered with cookie butter mousse, finished with a caramel drip and crushed speculoos.',
    rating: 4.8, reviews: 221, tags: ['caramel', 'eggless'], allergens: ['gluten', 'dairy'], weight: '½ kg',
    isEggless: true, inStock: true, options: [cakeSizes],
  },
  {
    id: 'p7', slug: 'classic-butter-croissant', name: 'Classic Butter Croissant', category: 'pastries',
    price: 14900, art: 'wink', tone: 'pink',
    shortDescription: '72-hour laminated, 81 flaky layers.',
    description: 'Laminated over three days with cultured French-style butter for a shattering crust and honeycomb crumb.',
    rating: 4.8, reviews: 655, tags: ['breakfast', 'bestseller'], allergens: ['gluten', 'dairy'], weight: '85 g',
    isBestseller: true, inStock: true, options: [boxOf(14900)],
  },
  {
    id: 'p8', slug: 'cinnamon-swirl-roll', name: 'Cinnamon Swirl Roll', category: 'pastries',
    price: 15900, art: 'whisk', tone: 'rose',
    shortDescription: 'Brioche spiral, cream cheese glaze.',
    description: 'Soft brioche rolled with brown sugar and Ceylon cinnamon, baked golden and drowned in cream cheese glaze.',
    rating: 4.9, reviews: 498, tags: ['breakfast'], allergens: ['gluten', 'dairy', 'egg'], weight: '140 g',
    isNew: true, inStock: true, options: [boxOf(15900)],
  },
  {
    id: 'p9', slug: 'pistachio-rose-macarons', name: 'Pistachio Rose Macarons', category: 'pastries',
    price: 34900, art: 'kiss', tone: 'checker',
    shortDescription: 'Box of 6 · pistachio, rose, raspberry.',
    description: 'Crisp almond shells with chewy centres, filled with pistachio ganache, rose buttercream and raspberry jam.',
    rating: 4.7, reviews: 176, tags: ['gift', 'gluten-free'], allergens: ['nuts', 'dairy', 'egg'], weight: '6 pcs',
    inStock: true,
  },
  {
    id: 'p10', slug: 'fudge-bomb-brownie', name: 'Fudge Bomb Brownie', category: 'brownies',
    price: 11900, art: 'shades', tone: 'pink',
    shortDescription: 'Crackly top, molten fudgy core.',
    description: 'Made with 70% dark chocolate and a shocking amount of butter. Crackly top, fudgy middle, zero regrets.',
    rating: 4.9, reviews: 932, tags: ['chocolate', 'bestseller'], allergens: ['gluten', 'dairy', 'egg'], weight: '100 g',
    isBestseller: true, inStock: true, options: [boxOf(11900)],
  },
  {
    id: 'p11', slug: 'nutella-swirl-brownie', name: 'Hazelnut Swirl Brownie', category: 'brownies',
    price: 12900, art: 'munch', tone: 'pink',
    shortDescription: 'Hazelnut ribbons through dark fudge.',
    description: 'Our fudge brownie marbled with ribbons of hazelnut chocolate spread and toasted hazelnuts.',
    rating: 4.8, reviews: 410, tags: ['chocolate', 'nutty'], allergens: ['gluten', 'dairy', 'egg', 'nuts'], weight: '100 g',
    inStock: true, options: [boxOf(12900)],
  },
  {
    id: 'p12', slug: 'sprinkle-party-donut', name: 'Sprinkle Party Donut', category: 'donuts',
    price: 10900, art: 'laugh', tone: 'cocoa',
    shortDescription: 'Pink glaze, rainbow sprinkles.',
    description: 'A fluffy yeast-raised donut dipped in strawberry glaze and buried under rainbow sprinkles.',
    rating: 4.6, reviews: 287, tags: ['kids'], allergens: ['gluten', 'dairy', 'egg'], weight: '80 g',
    inStock: true, options: [boxOf(10900)],
  },
  {
    id: 'p13', slug: 'matcha-mint-donut', name: 'Matcha Mint Donut', category: 'donuts',
    price: 11900, art: 'wink', tone: 'checker',
    shortDescription: 'Ceremonial matcha glaze, white choc.',
    description: 'Yeast-raised donut glazed with ceremonial-grade matcha and a drizzle of white chocolate.',
    rating: 4.7, reviews: 143, tags: ['new'], allergens: ['gluten', 'dairy', 'egg'], weight: '80 g',
    isNew: true, inStock: false, options: [boxOf(11900)],
  },
  {
    id: 'p14', slug: 'lemon-blueberry-cupcake', name: 'Lemon Blueberry Cupcake', category: 'cupcakes',
    price: 12900, art: 'treat', tone: 'rose',
    shortDescription: 'Zesty lemon curd, blueberry frosting.',
    description: 'Lemon sponge with a hidden curd centre, topped with blueberry buttercream. Sunshine in a wrapper.',
    rating: 4.7, reviews: 201, tags: ['fruity', 'eggless'], allergens: ['gluten', 'dairy'], weight: '90 g',
    isEggless: true, inStock: true, options: [boxOf(12900)],
  },
]
