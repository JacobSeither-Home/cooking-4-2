// ─────────────────────────────────────────────────────────────────────────────
// Recipe Service
// Communicates with the Cloudflare Worker proxy to fetch and parse recipes.
// Set VITE_WORKER_URL in your .env file (see README).
// ─────────────────────────────────────────────────────────────────────────────

const WORKER_URL = import.meta.env.VITE_WORKER_URL || ''

// ── Fetch and parse a recipe from a URL ───────────────────────────────────────
export async function importRecipeFromUrl(url) {
  if (!WORKER_URL) throw new Error('VITE_WORKER_URL is not set. See README.')
  const res  = await fetch(`${WORKER_URL}/recipe?url=${encodeURIComponent(url)}`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Failed to fetch recipe (${res.status})`)
  }
  return res.json()
}

// ── Search across a list of sites ─────────────────────────────────────────────
export async function searchRecipes(query, sites = []) {
  if (!WORKER_URL) throw new Error('VITE_WORKER_URL is not set. See README.')
  const enabledDomains = sites.filter(s => s.enabled).map(s => s.domain)
  if (enabledDomains.length === 0) return []

  const params = new URLSearchParams({
    q: query,
    sites: enabledDomains.join(','),
  })
  const res = await fetch(`${WORKER_URL}/search?${params}`)
  if (!res.ok) throw new Error(`Search failed (${res.status})`)
  return res.json() // returns [{ title, url, image, description, site }]
}

// ── Ingredient category heuristics (client-side) ──────────────────────────────
const CATEGORY_MAP = {
  produce:    ['apple','banana','carrot','celery','garlic','ginger','onion','pepper','potato','tomato','lettuce','spinach','kale','lemon','lime','cucumber','avocado','mushroom','broccoli','cauliflower','zucchini','squash','herb','parsley','cilantro','basil','thyme','rosemary','mint','scallion','leek','shallot'],
  protein:    ['chicken','beef','pork','lamb','turkey','salmon','tuna','shrimp','fish','egg','tofu','tempeh','bacon','sausage','steak','ground'],
  dairy:      ['milk','cream','butter','cheese','yogurt','sour cream','cream cheese','mozzarella','parmesan','cheddar','feta','brie','ricotta','half and half'],
  grains:     ['rice','pasta','flour','bread','oat','quinoa','barley','couscous','noodle','tortilla','breadcrumb','panko','cornmeal'],
  pantry:     ['oil','vinegar','soy sauce','fish sauce','hot sauce','ketchup','mustard','mayonnaise','honey','sugar','salt','pepper','cumin','paprika','turmeric','cinnamon','oregano','bay leaf','stock','broth','can','tomato paste','coconut milk'],
  frozen:     ['frozen','ice cream'],
  other:      [],
}

// ── Spices ────────────────────────────────────────────────────────────────────
// Checked before the keyword map, which would file "ground cloves" under protein
// and "garlic powder" under produce.
const HERBS = 'basil|parsley|thyme|rosemary|oregano|sage|dill|mint|tarragon|marjoram|cilantro|chives?'
const SPICE_BLEND   = /\b(seasoning|spice mix|spice rub|dry rub)\b/
const NOT_A_SPICE   = /\b(fresh|sauce|paste|vinegar|broth|stock|bouillon|butter|cream|cheese|chocolate|bread|rolls?|cereal|chips|crackers|nuts|peanuts|beans?|tomato(es)?|beef|pork|chicken|turkey|sausage|bacon|fish|salmon|shrimp|(no|low|reduced|less)[- ]salt)\b/
const SPICE = new RegExp(`\\b(${[
  '(chill?i|chile|garlic|onion|curry|mustard|ginger|cayenne) powder', '(garlic|onion|celery|sea|kosher|table) salt', 'salt',
  'cumin', 'paprika', 'turmeric', 'cinnamon', 'nutmeg', 'allspice', 'cardamom', 'coriander', 'cayenne', 'saffron', 'sumac',
  'star anise', 'garam masala', "za'?atar", 'oregano', 'bay lea(f|ves)', 'creole', 'cajun', 'old bay', 'crab boil',
  '(sesame|mustard|celery|fennel|poppy|caraway|cumin) seeds?', 'peppercorns?', '(black|white) pepper', '(chill?i|pepper|parsley) flakes',
  'ground (ginger|mustard|pepper)', '(ground|whole) cloves?', `(dried|dry|ground) (${HERBS})`,
].join('|')})\\b`)
const PLAIN_PEPPER = /^((freshly )?(ground|cracked) )?pepper$/
const SHELF_HERB   = new RegExp(`^(${HERBS})( leaves)?$`)

function isSpice(lower, inPantry) {
  const head = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[,(]/)[0].trim()
  if (SPICE_BLEND.test(head) || /\btajin\b/.test(head)) return true
  if (NOT_A_SPICE.test(head) || /\bcloves?\b.*\bgarlic\b/.test(head)) return false
  // "Basil leaves" in a recipe means fresh; stored in a pantry it's a jar of dried
  return SPICE.test(head) || PLAIN_PEPPER.test(head) || (inPantry && SHELF_HERB.test(head))
}

export function categorizeIngredient(name, { inPantry = false } = {}) {
  const lower = name.toLowerCase()
  if (isSpice(lower, inPantry)) return 'spices'
  if (/\bsauce\b/.test(lower)) return 'pantry'
  for (const [cat, keywords] of Object.entries(CATEGORY_MAP)) {
    if (keywords.some(k => lower.includes(k))) return cat
  }
  return 'other'
}

// ── Build a grocery list from a set of recipes ────────────────────────────────
export function buildGroceryList(recipes) {
  const map = new Map()

  for (const recipe of recipes) {
    for (const ing of (recipe.ingredients || [])) {
      const key = normalizeIngredientName(ing.name || ing)
      if (map.has(key)) {
        const existing = map.get(key)
        map.set(key, { ...existing, quantity: combineQuantities(existing, ing) })
      } else {
        map.set(key, {
          ingredient: key,
          quantity:   ing.quantity || '',
          unit:       ing.unit     || '',
          category:   categorizeIngredient(ing.name || ing),
          checked:    false,
          assignedTo: 'both',
          recipeIds:  [recipe.id],
        })
      }
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
    a.ingredient.localeCompare(b.ingredient)
  )
}

const CATEGORY_ORDER = ['produce','protein','dairy','grains','pantry','spices','frozen','other']

function normalizeIngredientName(name) {
  return name.trim().toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^(fresh|dried|chopped|minced|sliced|grated|cooked|raw|large|small|medium)\s+/i, '')
}

function combineQuantities(a, b) {
  const qa = parseFloat(a.quantity) || 0
  const qb = parseFloat(b.quantity) || 0
  if (a.unit === b.unit) return String(qa + qb)
  return `${a.quantity} + ${b.quantity || ''}`.trim()
}
