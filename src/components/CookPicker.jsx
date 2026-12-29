import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ChefHat, ChevronRight } from 'lucide-react'
import { PageHeader, EmptyState } from './DecoFrame'

// meals: [{ plan, recipe }] from today onward, in date order
export default function CookPicker({ meals, today }) {
  const navigate = useNavigate()

  return (
    <div className="animate-fade-in">
      <PageHeader title="Cooking" subtitle="Pick a planned meal" icon={ChefHat} />
      {meals.length === 0 ? (
        <EmptyState
          icon={ChefHat}
          title="No meals planned"
          message="Meals planned for today or later show up here."
          action={<button onClick={() => navigate('/plan')} className="btn-ghost text-sm">Open meal plan</button>}
        />
      ) : (
        <ul className="px-4 py-3 space-y-3">
          {meals.map(({ plan, recipe }) => (
            <li key={plan.id}>
              <button
                onClick={() => navigate('/cook', { state: { planId: plan.id } })}
                className="card w-full p-3 flex items-center gap-3 text-left"
              >
                {recipe.image
                  ? <img src={recipe.image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                  : <span className="w-14 h-14 rounded-lg bg-raised flex items-center justify-center text-2xl flex-shrink-0">🍳</span>
                }
                <span className="flex-1 min-w-0">
                  <span className="block text-xs text-gold/80">
                    {plan.date === today ? 'Today' : format(parseISO(plan.date), 'EEEE, MMM d')}
                  </span>
                  <span className="block text-sm text-cream truncate">{recipe.title}</span>
                </span>
                <ChevronRight size={16} className="text-cream/40 flex-shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
