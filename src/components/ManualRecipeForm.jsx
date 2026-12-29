import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const UNITS = new Set([
  'lb', 'lbs', 'pound', 'pounds', 'oz', 'ounce', 'ounces', 'g', 'gram', 'grams', 'kg', 'ml', 'l', 'liter', 'liters',
  'cup', 'cups', 'tbsp', 'tbs', 'tablespoon', 'tablespoons', 'tsp', 'teaspoon', 'teaspoons',
  'pint', 'pints', 'quart', 'quarts', 'can', 'cans', 'clove', 'cloves', 'bag', 'bags', 'bar', 'bars',
  'cube', 'cubes', 'stalk', 'stalks', 'slice', 'slices', 'package', 'packages', 'pinch', 'dash', 'large', 'medium', 'small',
])

// Amounts like 2, 1.5, 1/2, 1 1/2, 1½, ½ and 2-3
const NUM = '(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d*\\.\\d+|\\d+\\s*[¼½¾⅓⅔⅛]|\\d+|[¼½¾⅓⅔⅛])'
const QUANTITY = new RegExp(`^(${NUM}(?:\\s*[-–]\\s*${NUM})?)\\s*(.*)$`)

// "2 lbs ground beef" -> { quantity: '2', unit: 'lbs', name: 'ground beef' }
function parseIngredientLine(line) {
  const text = line.trim()
  const m = text.match(QUANTITY)
  if (!m || !m[2]) return { name: text, quantity: '', unit: '' }
  const [, quantity, rest] = m
  const [first, ...others] = rest.split(/\s+/)
  const unit = first.replace(/\.$/, '')
  if (others.length > 0 && UNITS.has(unit.toLowerCase())) {
    return { name: others.join(' '), quantity, unit }
  }
  return { name: rest, quantity, unit: '' }
}

// Lets a recipe exported as JSON ({title, servings, ingredients[], steps[]}) fill the form
function ingredientToLine(ing) {
  if (typeof ing === 'string') return ing
  return [ing.quantity, ing.unit, ing.name].filter(Boolean).join(' ')
}

export default function ManualRecipeForm({ onSave, onClose }) {
  const [title, setTitle]             = useState('')
  const [servings, setServings]       = useState('')
  const [ingredients, setIngredients] = useState('')
  const [steps, setSteps]             = useState('')
  const [jsonText, setJsonText]       = useState('')
  const [error, setError]             = useState(null)
  const [saving, setSaving]           = useState(false)

  // Lock body scroll while the form is open
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])

  const loadJson = () => {
    try {
      const r = JSON.parse(jsonText)
      setTitle(r.title || '')
      setServings(r.servings ? String(r.servings) : '')
      setIngredients((r.ingredients || []).map(ingredientToLine).join('\n'))
      setSteps((r.steps || []).join('\n'))
      setJsonText('')
      setError(null)
    } catch {
      setError('That does not look like valid recipe JSON.')
    }
  }

  const handleSave = async () => {
    if (!title.trim()) return setError('Give the recipe a title.')
    const ingList = ingredients.split('\n').map(l => l.trim()).filter(Boolean).map(parseIngredientLine)
    if (ingList.length === 0) return setError('Add at least one ingredient.')
    setSaving(true)
    try {
      await onSave({
        title: title.trim(),
        servings: parseInt(servings, 10) || 4,
        ingredients: ingList,
        steps: steps.split('\n').map(l => l.trim()).filter(Boolean),
        image: null,
        sourceSite: 'My recipes',
        sourceUrl: `manual:${Date.now()}`,
      })
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  // Rendered on <body> so the bottom nav can't cover the Save button.
  // Tapping the backdrop does nothing, so a stray tap can't lose what was typed.
  return createPortal(
    <div className="fixed inset-0 z-[60] bg-base/90 backdrop-blur-sm flex items-end justify-center">
      <div className="w-full max-w-lg bg-surface border border-border rounded-t-2xl flex flex-col animate-slide-up"
           style={{ maxHeight: '92dvh' }}>
        <div className="flex items-center justify-between px-5 pt-4 pb-2 flex-shrink-0">
          <h2 className="font-display text-xl text-cream">Add recipe</h2>
          <button onClick={onClose} className="btn-icon"><X size={16} /></button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-6 space-y-3">
          <input className="w-full" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
          <input className="w-full" placeholder="Servings" inputMode="numeric" value={servings} onChange={e => setServings(e.target.value)} />
          <textarea className="w-full" rows={8} placeholder={'Ingredients, one per line\n2 lbs ground beef chuck\n1 tbsp minced garlic'}
                    value={ingredients} onChange={e => setIngredients(e.target.value)} />
          <textarea className="w-full" rows={5} placeholder="Steps, one per line"
                    value={steps} onChange={e => setSteps(e.target.value)} />

          <details className="text-xs text-cream/50">
            <summary className="cursor-pointer">Fill from recipe JSON</summary>
            <textarea className="w-full mt-2" rows={4} placeholder="Paste JSON here" value={jsonText} onChange={e => setJsonText(e.target.value)} />
            <button type="button" onClick={loadJson} disabled={!jsonText.trim()} className="btn-ghost mt-2 disabled:opacity-40">Fill form</button>
          </details>

          {error && <div className="text-xs text-pink bg-pink/10 border border-pink/20 rounded-lg px-3 py-2">{error}</div>}
          <button onClick={handleSave} disabled={saving} className="btn-gold w-full disabled:opacity-50">
            {saving ? '…' : 'Save recipe'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
