// ─────────────────────────────────────────────────────────────────────────────
// Ingredient categories
// Works out which part of the store an ingredient belongs to from its name.
// Rules run top to bottom and the first match wins, so the order matters:
// "chicken broth" must reach pantry before protein, "egg noodles" grains before dairy.
// ─────────────────────────────────────────────────────────────────────────────

// Shown in this order on the grocery list
export const CATEGORY_LABELS = {
  produce: '🥦 Produce',
  protein: '🥩 Meat & Seafood',
  dairy:   '🧀 Dairy & Eggs',
  grains:  '🌾 Bread & Grains',
  canned:  '🥫 Canned Goods',
  pantry:  '🫙 Pantry',
  spices:  '🧂 Spices',
  snacks:  '🍫 Snacks & Sweets',
  drinks:  '🥤 Drinks',
  frozen:  '🧊 Frozen',
  other:   '📦 Other',
}

const words = (...list) => new RegExp(`\\b(${list.join('|')})\\b`)

// ── Spices ────────────────────────────────────────────────────────────────────
const HERBS = 'basil|parsley|thyme|rosemary|oregano|sage|dill|mint|tarragon|marjoram|cilantro|chives?'
const SPICE_BLEND = /\b(seasoning|spice mix|spice rub|dry rub|tajin)\b/
const NOT_A_SPICE = /\b(fresh|sauce|paste|vinegar|broth|stock|bouillon|butter|cream|cheese|chocolate|bread|rolls?|cereal|chips|crackers|nuts|peanuts|beans?|tomato(es)?|beef|pork|chicken|turkey|sausage|bacon|fish|salmon|shrimp|(no|low|reduced|less)[- ]salt)\b/
const SPICE = words(
  '(chill?i|chile|garlic|onion|curry|mustard|ginger|cayenne) powder', 'salt',
  'cumin', 'paprika', 'turmeric', 'cinnamon', 'nutmeg', 'allspice', 'cardamom', 'coriander', 'cayenne', 'saffron', 'sumac',
  'star anise', 'garam masala', "za'?atar", 'oregano', 'bay lea(f|ves)', 'creole', 'cajun', 'old bay', 'crab boil',
  '(sesame|mustard|celery|fennel|poppy|caraway) seeds?', 'peppercorns?', '(black|white) pepper', '(chill?i|pepper|parsley) flakes',
  'ground (ginger|mustard|pepper)', '(ground|whole) cloves?', `(dried|dry|ground) (${HERBS})`,
)
const PLAIN_PEPPER = /^((freshly )?(ground|cracked) )?pepper$/
const SHELF_HERB   = new RegExp(`^(${HERBS})( leaves)?$`)

function isSpice(name, inPantry) {
  if (SPICE_BLEND.test(name)) return true
  if (NOT_A_SPICE.test(name) || /\bcloves?\b.*\bgarlic\b/.test(name)) return false
  // "Basil leaves" in a recipe means fresh; stored in a pantry it's a jar of dried
  return SPICE.test(name) || PLAIN_PEPPER.test(name) || (inPantry && SHELF_HERB.test(name))
}

// ── Everything else ───────────────────────────────────────────────────────────
const FROZEN = words('frozen', 'ice cream', 'sorbet', 'popsicles?')

const DRINKS = words(
  'beer', 'wine(?! vinegar)', 'cider(?! vinegar)', 'vodka', 'rum', 'bourbon', 'whiske?y', 'tequila', 'brandy',
  '(club|cola|lemon-lime) soda', 'cola', 'sparkling water', 'coffee', 'tea', 'tea bags',
  '(orange|apple|cranberry|grape|pineapple) juice',
)

const CANNED = words(
  'cans?', 'canned', 'tomato (paste|sauce|puree)', '(diced|crushed|stewed|whole peeled|fire[- ]roasted) tomato(es)?',
  '(black|kidney|pinto|chill?i|cannellini|garbanzo|navy|white|baked|refried|great northern|butter|red) beans?', 'chickpeas?',
  'coconut milk', '(evaporated|condensed) milk', 'pumpkin puree', 'soup', 'hominy', 'rotel',
)

const PANTRY = words(
  'sauce', 'vinegar', 'broth', 'stock', 'bouillon', '(peanut|almond|cashew) butter', 'cream of tartar',
  'sugar(?! snap)', 'honey(?! ham)', 'syrup', 'molasses', 'ketchup', 'mustard(?! greens)', 'mayo', 'mayonnaise', 'relish', 'pickle[sd]?',
  'capers', 'olives?(?! oil)', 'salsa', 'pesto', 'dressing', 'marinade', 'jam', 'jelly', 'preserves', 'miso', 'tahini',
  'baking (soda|powder)', 'yeast', 'corn ?starch', 'cocoa', 'vanilla( extract| bean)?$', 'extract', 'gelatin', 'shortening', 'cooking spray',
  'lentils?', 'split peas', 'dried beans', 'raisins', 'almonds', 'walnuts', 'pecans', 'cashews', 'peanuts', 'pine nuts', 'sriracha',
)
const OIL = /\boil$/

const SNACKS = words(
  'chips', 'crackers', 'pretzels', 'popcorn', 'chocolate', 'cookies?', 'candy', 'marshmallows?', 'graham',
)

const GRAINS = words(
  'rice', 'pasta', 'spaghetti', 'penne', 'macaroni', 'lasagna', 'orzo', 'linguine', 'fettuccine', 'rigatoni', 'ramen', 'noodles?',
  'flour', 'bread', 'breadcrumbs?', 'panko', 'buns?', 'rolls?', 'bagels?', 'baguette', 'pita', 'naan', 'tortillas?', 'croutons',
  'oats?', 'oatmeal', 'quinoa', 'barley', 'couscous', 'cornmeal', 'grits', 'polenta', 'cereal', 'wrappers?',
)

const PROTEIN = words(
  'chicken', 'beef', 'pork', 'lamb', 'turkey', 'veal', 'duck', 'steaks?', 'chuck', 'brisket', '(?<!celery )ribs', 'meat', 'meatballs?',
  'bacon', 'ham', 'prosciutto', 'pancetta', 'sausages?', 'chorizo', 'andouille', 'kielbasa', 'pepperoni', 'salami', 'hot dogs?', 'bratwurst',
  'fish', 'salmon', 'tuna', 'cod', 'tilapia', 'halibut', 'anchov(y|ies)', 'shrimp', 'prawns?', 'crab', 'lobster', 'scallops?', 'mussels?', 'clams?',
  'tofu', 'tempeh',
)

const LEAFY = words('lettuce', 'squash', 'greens')

const DAIRY = words(
  'milk', 'buttermilk', 'cream', 'half[- ]and[- ]half', 'butter', 'eggs?', 'yogh?urt', 'cheese', 'mozzarella', 'parmesan', 'cheddar',
  'feta', 'brie', 'ricotta', 'mascarpone', 'gruyere', 'provolone', 'monterey jack', 'pepper jack', 'gouda', 'queso fresco',
)

const PRODUCE = words(
  'apples?', 'bananas?', 'lemons?', 'limes?', 'oranges?', 'pears?', 'peach(es)?', 'mango(es|s)?', 'pineapples?', 'grapes?', 'melons?', 'watermelon',
  '\\w*berr(y|ies)', 'cherr(y|ies)', 'avocado(es|s)?', 'carrots?', 'celery', 'garlic', 'ginger', 'onions?', 'shallots?', 'scallions?', 'leeks?',
  'peppers?', 'jalapenos?', 'habaneros?', 'serranos?', 'poblanos?', 'chil[ei]s?', 'potato(es)?', 'yams?', 'tomato(es)?', 'tomatillos?', 'spinach', 'kale', 'arugula',
  'cabbage', 'chard', 'bok choy', 'cucumbers?', 'mushrooms?', 'broccoli', 'broccolini', 'cauliflower', 'zucchini', 'eggplants?', 'asparagus', 'artichokes?',
  'brussels sprouts', 'sprouts', 'beets?', 'radish(es)?', 'turnips?', 'parsnips?', 'fennel', 'okra', 'corn', 'peas', 'green beans?', 'herbs?', HERBS,
)

const RULES = [
  ['frozen',  FROZEN],
  ['spices',  (name, { inPantry }) => isSpice(name, inPantry)],
  ['drinks',  DRINKS],
  ['canned',  (name, { unit }) => /^cans?$/i.test(unit || '') || CANNED.test(name)],
  ['pantry',  name => PANTRY.test(name) || OIL.test(name)],
  ['snacks',  SNACKS],
  ['grains',  GRAINS],
  ['protein', PROTEIN],
  ['produce', LEAFY],
  ['dairy',   DAIRY],
  ['produce', PRODUCE],
]

function firstMatch(name, options) {
  const rule = RULES.find(([, test]) => typeof test === 'function' ? test(name, options) : test.test(name))
  return rule?.[0]
}

// options.unit: "can" means canned. options.inPantry: the item is something stocked at home.
export function categorizeIngredient(name, options = {}) {
  const full = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\([^)]*\)/g, ' ').trim()
  // What it is comes before the comma ("celery, chopped"); fall back to the rest ("boneless, skinless chicken")
  return firstMatch(full.split(',')[0].trim(), options) || firstMatch(full, options) || 'other'
}

// Sorts items already on a list, so lists made under older rules are right too. A stored
// "spices" is kept: it was decided from the full name ("dried basil"), and lists store only "basil".
export function groceryCategory(item) {
  return item.category === 'spices' ? 'spices' : categorizeIngredient(item.ingredient || '', { unit: item.unit })
}
