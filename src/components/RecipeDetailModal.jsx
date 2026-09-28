import { X, Clock, Users, ExternalLink, BookmarkCheck, Bookmark, Plus, Loader } from 'lucide-react'
import { StarRating, DecoDivider } from './DecoFrame'
import { useMealPlan } from '../hooks/useFirestore'
import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

// ── Interactive star picker ───────────────────────────────────────────────────
function StarPicker({ value = 0, onChange }) {
  const [hovered, setHovered] = useState(0)
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          onClick={() => onChange(n === value ? 0 : n)}   // tap same star to clear
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="w-7 h-7 flex items-center justify-center text-xl transition-colors"
          title={`${n} star${n !== 1 ? 's' : ''}`}
        >
          <span className={
            n <= (hovered || value)
              ? 'text-gold drop-shadow-[0_0_4px_rgba(202,163,98,0.6)]'
              : 'text-cream/20'
          }>★</span>
        </button>
      ))}
      {value > 0 && (
        <span className="text-xs text-cream/30 ml-1 self-center">{value.toFixed(1)}</span>
      )}
    </div>
  )
}

// ── Complexity picker ─────────────────────────────────────────────────────────
const COMPLEXITY_LEVELS = [
  { value: 1, label: 'Easy',   emoji: '🥗' },
  { value: 2, label: 'Medium', emoji: '🍳' },
  { value: 3, label: 'Hard',   emoji: '👨‍🍳' },
]

function ComplexityPicker({ value, onChange }) {
  return (
    <div className="flex gap-1.5">
      {COMPLEXITY_LEVELS.map(({ value: v, label, emoji }) => (
        <button
          key={v}
          onClick={() => onChange(v === value ? 0 : v)}   // tap same to clear
          className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-full border transition-all
            ${value === v
              ? 'border-gold/50 bg-gold/10 text-gold'
              : 'border-border text-cream/30 hover:border-gold/30 hover:text-cream/60'}`}
        >
          <span>{emoji}</span>
          {label}
        </button>
      ))}
    </div>
  )
}

// ── Main modal ────────────────────────────────────────────────────────────────
export default function RecipeDetailModal({ recipe, isSaved, onSave, onClose, onUpdate }) {
  const { addPlan } = useMealPlan()
  const navigate    = useNavigate()
  const [adding, setAdding] = useState(false)
  const [added,  setAdded]  = useState(false)
  const scrollRef = useRef(null)

  // Lock body scroll while modal is open
  useEffect(() => {
<<<<<<< HEAD
    const prevOverflow   = document.body.style.overflow
    const prevOverscroll = document.body.style.overscrollBehavior
    document.body.style.overflow          = 'hidden'
    document.body.style.overscrollBehavior = 'none'
    return () => {
      document.body.style.overflow          = prevOverflow
=======
    const prevOverflow  = document.body.style.overflow
    const prevOverscroll = document.body.style.overscrollBehavior
    document.body.style.overflow         = 'hidden'
    document.body.style.overscrollBehavior = 'none'
    return () => {
      document.body.style.overflow         = prevOverflow
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
      document.body.style.overscrollBehavior = prevOverscroll
    }
  }, [])

  // Scroll to top whenever loading finishes (content just replaced skeleton)
  useEffect(() => {
    if (!recipe._loading && scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [recipe._loading])

  const handleAddToPlan = async () => {
    setAdding(true)
    await addPlan({
      date:        new Date().toISOString().split('T')[0],
      recipeId:    recipe.id || null,
      recipeTitle: recipe.title,
      recipeImage: recipe.image || null,
      sourceSite:  recipe.sourceSite || '',
      servings:    recipe.servings || 2,
      notes:       '',
      assignedTo:  'both',
    })
    setAdded(true)
    setAdding(false)
  }

  const isLoading = recipe._loading === true
  const loadError = recipe._loadError

  return (
<<<<<<< HEAD
    /* Backdrop — wheel events stopped so background page can't scroll */
=======
    /* Backdrop */
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
    <div
      className="fixed inset-0 z-50 bg-base/90 backdrop-blur-sm flex items-end justify-center overflow-hidden"
      onClick={e => e.target === e.currentTarget && onClose()}
      onWheel={e => e.stopPropagation()}
      onTouchMove={e => e.stopPropagation()}
    >
      {/* Sheet — flex column so only the body scrolls */}
      <div
        className="w-full max-w-lg bg-surface border border-border rounded-t-2xl flex flex-col animate-slide-up"
<<<<<<< HEAD
        style={{ maxHeight: '92dvh' }}
=======
        style={{ maxHeight: '90dvh' }}
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
      >
        {/* Drag handle — never scrolls away */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Scrollable body */}
<<<<<<< HEAD
        <div ref={scrollRef} className="overflow-y-auto overscroll-contain flex-1">
=======
        <div className="overflow-y-auto overscroll-contain flex-1">
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
          {/* Image */}
          {recipe.image && (
            <div className="relative h-56 overflow-hidden flex-shrink-0">
              <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
            </div>
          )}

          <div className="px-5 pb-8 space-y-4">
            {/* Title + meta */}
            <div>
              <div className="flex items-start justify-between gap-3 mt-2">
                <h2 className="font-display text-2xl text-cream leading-tight flex-1">{recipe.title}</h2>
                <button onClick={onClose} className="btn-icon flex-shrink-0">
                  <X size={16} />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-cream/50">
                {(recipe.sourceSite || recipe.site) && (
                  <span className="bg-raised border border-border px-2 py-0.5 rounded-full text-cream/60">
                    {recipe.sourceSite || recipe.site}
                  </span>
                )}
                {recipe.prepTime && (
                  <span className="flex items-center gap-1"><Clock size={11} /> {recipe.prepTime + (recipe.cookTime || 0)} min</span>
                )}
                {recipe.servings && (
                  <span className="flex items-center gap-1"><Users size={11} /> {recipe.servings} servings</span>
                )}
                {recipe.rating > 0 && <StarRating rating={recipe.rating} size={12} />}
<<<<<<< HEAD
                {recipe.complexity > 0 && (
                  <span className="bg-raised border border-border px-2 py-0.5 rounded-full text-cream/60">
                    {COMPLEXITY_LEVELS.find(c => c.value === recipe.complexity)?.label ?? ''}
                  </span>
                )}
=======
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
              </div>

              {recipe.description && (
                <p className="text-sm text-cream/60 mt-2 leading-relaxed">{recipe.description}</p>
              )}
            </div>

            <DecoDivider />

            {/* Loading state */}
            {isLoading && (
              <div className="flex flex-col items-center gap-3 py-6 text-cream/40">
                <Loader size={20} className="animate-spin text-gold/60" />
                <p className="text-xs font-body">Fetching full recipe…</p>
                <div className="w-full space-y-2 mt-2">
<<<<<<< HEAD
                  {[1, 2, 3, 4].map(i => (
=======
                  {[1,2,3,4].map(i => (
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
                    <div key={i} className="flex gap-2 items-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold/20 flex-shrink-0" />
                      <div className="skeleton h-3 rounded flex-1" style={{ opacity: 0.6 - i * 0.1 }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Load error */}
            {loadError && !isLoading && (
              <div className="text-xs text-pink bg-pink/10 border border-pink/20 rounded-lg px-3 py-2">
                Couldn't load full recipe: {loadError}
              </div>
            )}

<<<<<<< HEAD
            {/* Ingredients — all of them */}
            {!isLoading && recipe.ingredients?.length > 0 && (
              <section>
                <h3 className="font-display text-sm text-gold/80 uppercase tracking-widest mb-3">
                  Ingredients
                </h3>
=======
            {/* Ingredients */}
            {!isLoading && recipe.ingredients?.length > 0 && (
              <section>
                <h3 className="font-display text-sm text-gold/80 uppercase tracking-widest mb-3">Ingredients</h3>
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
                <ul className="space-y-1.5">
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-cream/80">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold/40 mt-1.5 flex-shrink-0" />
                      <span>
                        {ing.quantity && <span className="text-gold/70">{ing.quantity} {ing.unit} </span>}
                        {ing.name || ing}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

<<<<<<< HEAD
            {/* Steps — all of them */}
=======
            {/* Steps */}
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
            {!isLoading && recipe.steps?.length > 0 && (
              <section>
                <h3 className="font-display text-sm text-gold/80 uppercase tracking-widest mb-3">Method</h3>
                <ol className="space-y-3">
<<<<<<< HEAD
                  {recipe.steps.map((step, i) => (
=======
                  {recipe.steps.slice(0, 3).map((step, i) => (
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
                    <li key={i} className="flex gap-3 text-sm text-cream/70 leading-relaxed">
                      <span className="step-bubble flex-shrink-0">{i + 1}</span>
                      <span className="pt-1">{step}</span>
                    </li>
                  ))}
<<<<<<< HEAD
=======
                  {recipe.steps.length > 3 && (
                    <p className="text-xs text-cream/30 pl-11">+{recipe.steps.length - 3} more steps</p>
                  )}
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
                </ol>
              </section>
            )}

<<<<<<< HEAD
            {/* ── Your rating & complexity (only for saved recipes) ── */}
            {isSaved && recipe.id && onUpdate && (
              <>
                <DecoDivider label="Your review" />
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] text-cream/40 uppercase tracking-widest mb-1.5 font-display">
                      Stars
                    </p>
                    <StarPicker
                      value={recipe.rating || 0}
                      onChange={(n) => onUpdate({ rating: n })}
                    />
                  </div>
                  <div>
                    <p className="text-[11px] text-cream/40 uppercase tracking-widest mb-1.5 font-display">
                      Complexity
                    </p>
                    <ComplexityPicker
                      value={recipe.complexity || 0}
                      onChange={(n) => onUpdate({ complexity: n })}
                    />
                  </div>
                </div>
              </>
            )}

=======
>>>>>>> 15277a8f16f3af918ae5e6498fd926ae53821ee3
            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={onSave}
                className={`flex-1 ${isSaved ? 'btn-ghost' : 'btn-gold'}`}
              >
                {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                {isSaved ? 'Saved' : 'Save Recipe'}
              </button>

              <button
                onClick={handleAddToPlan}
                disabled={adding || isLoading}
                className="flex-1 btn-pink disabled:opacity-50"
              >
                <Plus size={15} />
                {added ? 'Added!' : adding ? '…' : 'Add to Plan'}
              </button>
            </div>

            {(recipe.sourceUrl || recipe.url) && (
              <a
                href={recipe.sourceUrl || recipe.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-xs text-cream/30 hover:text-gold transition-colors"
              >
                <ExternalLink size={12} />
                View on {recipe.sourceSite || recipe.site || 'original site'}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
