import { Check } from 'lucide-react'

// checked: Set of ingredient positions in the recipe
export default function IngredientChecklist({ ingredients, checked, onToggle }) {
  return (
    <ul>
      {ingredients.map((ing, i) => {
        const done = checked.has(i)
        return (
          <li key={i}>
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              onClick={() => onToggle(i)}
              className={`w-full py-2 flex items-center gap-3 text-left text-sm transition-all ${done ? 'opacity-40' : ''}`}
            >
              <span className={`w-5 h-5 rounded border flex-shrink-0 flex items-center justify-center transition-all
                ${done ? 'bg-gold border-gold' : 'border-gold/40'}`}>
                {done && <Check size={13} stroke="#0D0608" strokeWidth={3} />}
              </span>
              <span className={done ? 'line-through text-cream/60' : 'text-cream/80'}>
                {ing.quantity && <span className="text-gold/70">{ing.quantity} {ing.unit} </span>}
                {ing.name || ing}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
