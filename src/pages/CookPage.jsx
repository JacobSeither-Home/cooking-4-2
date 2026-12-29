import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { ChevronLeft, ChevronRight, ChevronDown, ExternalLink } from 'lucide-react'
import { DecoDivider, DecoCornerFrame, DecoSunburst } from '../components/DecoFrame'
import CookPicker from '../components/CookPicker'
import IngredientChecklist from '../components/IngredientChecklist'
import { useMealPlan, useRecipes } from '../hooks/useFirestore'
import {
  loadProgress, saveProgress, clearProgress, getCurrentMeal, setCurrentMeal, clearCurrentMeal,
} from '../services/cookProgress'

// Opens the meal tapped in the plan, else the one already being cooked,
// else today's meal if there is only one. Otherwise asks which meal.
export default function CookPage() {
  const { state } = useLocation()
  const { plans, loading: plansLoading } = useMealPlan()
  const { recipes, loading: recipesLoading } = useRecipes()

  if (plansLoading || recipesLoading) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <DecoSunburst size={48} className="animate-shimmer" />
      </div>
    )
  }

  const meals = plans
    .map(plan => ({ plan, recipe: recipes.find(r => r.id === plan.recipeId) }))
    .filter(m => m.recipe)
  const findMeal = (id) => id && meals.find(m => m.plan.id === id)

  const today = format(new Date(), 'yyyy-MM-dd')
  const todays = meals.filter(m => m.plan.date === today)

  const meal = findMeal(state?.planId) ||
    (!state?.pick && (findMeal(getCurrentMeal()) || (todays.length === 1 && todays[0])))

  return meal
    ? <CookMeal key={meal.plan.id} planId={meal.plan.id} recipe={meal.recipe} />
    : <CookPicker meals={meals.filter(m => m.plan.date >= today)} today={today} />
}

function CookMeal({ planId, recipe }) {
  const navigate = useNavigate()

  const [progress, setProgress] = useState(() => loadProgress(planId))
  const [listOpen, setListOpen] = useState(false)   // ingredient list inside the step card
  const [timer,   setTimer]   = useState(null)
  const [running, setRunning] = useState(false)

  useEffect(() => { setCurrentMeal(planId) }, [planId])

  // Timer countdown
  useEffect(() => {
    if (!running || timer === null) return
    if (timer <= 0) { setRunning(false); return }
    const id = setInterval(() => setTimer(t => t - 1), 1000)
    return () => clearInterval(id)
  }, [running, timer])

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const steps = recipe.steps || []
  const ingredients = recipe.ingredients || []
  const { checked } = progress
  const step = Math.min(progress.step, Math.max(steps.length - 1, 0))
  const currentStep = steps[step]
  const isLast  = step === steps.length - 1
  const isFirst = step === 0

  const update = (changes) => {
    const next = { ...progress, ...changes }
    setProgress(next)
    saveProgress(planId, next)
  }

  const goToStep = (i) => update({ step: i })

  const toggleIngredient = (i) => {
    const next = new Set(checked)
    next.has(i) ? next.delete(i) : next.add(i)
    update({ checked: next })
  }

  const finish = () => {
    clearProgress(planId)
    clearCurrentMeal()
    navigate('/plan')
  }

  const remaining = ingredients.filter((_, i) => !checked.has(i))
  // Only speak up for someone who is using the checklist
  const showReminder = isLast && checked.size > 0 && remaining.length > 0

  return (
    <div className="animate-fade-in min-h-screen">
      {/* Header with image */}
      <div className="relative h-52">
        {recipe.image
          ? <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
          : <div className="w-full h-full bg-raised flex items-center justify-center text-5xl">🍳</div>
        }
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/60 to-transparent" />

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 px-4 pb-4">
          <h1 className="font-display text-2xl text-cream drop-shadow-lg">{recipe.title}</h1>
          {recipe.sourceSite && (
            <p className="text-xs text-cream/50 mt-0.5">{recipe.sourceSite}</p>
          )}
        </div>
      </div>

      <div className="px-4 pb-8 space-y-5 mt-3">
        <button
          onClick={() => navigate('/cook', { state: { pick: true } })}
          className="text-xs text-cream/50 underline hover:text-cream"
        >
          Cook a different meal
        </button>

        {/* Ingredients checklist */}
        {ingredients.length > 0 && (
          <section className="card p-4">
            <div className="flex items-baseline justify-between mb-2">
              <h2 className="font-display text-sm text-gold/80 uppercase tracking-widest">
                Ingredients
              </h2>
              {checked.size > 0 && (
                <div className="flex items-baseline gap-3 text-xs text-cream/50">
                  <span>{checked.size} of {ingredients.length} added</span>
                  <button onClick={() => update({ checked: new Set() })} className="py-1 underline hover:text-cream">
                    Clear
                  </button>
                </div>
              )}
            </div>
            <IngredientChecklist ingredients={ingredients} checked={checked} onToggle={toggleIngredient} />
          </section>
        )}

        <DecoDivider label="Step by step" />

        {/* Step navigator */}
        {steps.length > 0 ? (
          <DecoCornerFrame className="card p-5 space-y-4">
            {/* Progress */}
            <div className="flex items-center justify-between text-xs text-cream/40">
              <span>Step {step + 1} of {steps.length}</span>
              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToStep(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === step ? 'bg-gold w-4' : i < step ? 'bg-gold/40' : 'bg-border'}`}
                  />
                ))}
              </div>
            </div>

            {/* Step content */}
            <div className="flex gap-4">
              <div className="step-bubble flex-shrink-0 mt-0.5">{step + 1}</div>
              <p className="text-base text-cream/90 leading-relaxed flex-1">{currentStep}</p>
            </div>

            {/* Same checklist, within reach of the step */}
            {ingredients.length > 0 && (
              <div className="border-y border-border">
                <button
                  onClick={() => setListOpen(o => !o)}
                  aria-expanded={listOpen}
                  className="w-full py-3 flex items-center justify-between text-xs text-gold/80"
                >
                  <span>
                    Check off ingredients
                    {checked.size > 0 && (remaining.length > 0 ? ` · ${remaining.length} left` : ' · all added')}
                  </span>
                  <ChevronDown size={14} className={`transition-transform ${listOpen ? 'rotate-180' : ''}`} />
                </button>
                {listOpen && (
                  <div className="max-h-64 overflow-y-auto pb-2">
                    <IngredientChecklist ingredients={ingredients} checked={checked} onToggle={toggleIngredient} />
                  </div>
                )}
              </div>
            )}

            {/* Timer */}
            <div className="flex items-center gap-3 pt-1">
              {[5, 10, 15].map(min => (
                <button
                  key={min}
                  onClick={() => { setTimer(min * 60); setRunning(false) }}
                  className="text-[10px] text-cream/30 hover:text-cream/60 border border-border rounded px-2 py-1"
                >
                  {min} min
                </button>
              ))}
              {timer !== null && (
                <div className="flex items-center gap-2 ml-auto">
                  <span className={`font-mono text-sm font-medium ${timer < 60 ? 'text-pink' : 'text-gold'}`}>
                    {formatTime(timer)}
                  </span>
                  <button
                    onClick={() => setRunning(r => !r)}
                    className="btn-icon w-7 h-7 text-xs"
                  >
                    {running ? '⏸' : '▶'}
                  </button>
                  <button
                    onClick={() => { setTimer(null); setRunning(false) }}
                    className="text-cream/30 hover:text-pink text-xs"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            {showReminder && (
              <p className="text-xs text-cream/70 bg-gold/10 border border-gold/20 rounded-lg px-3 py-2">
                <span className="text-gold">Not checked off yet: </span>
                {remaining.map(ing => ing.name || ing).join(', ')}
              </p>
            )}

            {/* Navigation */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => goToStep(step - 1)}
                disabled={isFirst}
                className="btn-ghost flex-1 text-sm disabled:opacity-20"
              >
                <ChevronLeft size={16} /> Prev
              </button>
              {isLast ? (
                <button
                  onClick={finish}
                  className="btn-gold flex-1 text-sm"
                >
                  Done! 🎉
                </button>
              ) : (
                <button
                  onClick={() => goToStep(step + 1)}
                  className="btn-pink flex-1 text-sm"
                >
                  Next <ChevronRight size={16} />
                </button>
              )}
            </div>
          </DecoCornerFrame>
        ) : (
          <div className="text-center py-8 space-y-3">
            <p className="text-cream/40 text-sm">No steps saved for this recipe.</p>
            {recipe.sourceUrl && !recipe.sourceUrl.startsWith('manual:') && (
              <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost text-sm">
                <ExternalLink size={14} /> View on {recipe.sourceSite || 'original site'}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
