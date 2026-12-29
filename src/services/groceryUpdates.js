// ─────────────────────────────────────────────────────────────────────────────
// Grocery list ticks and live updates
// Ticks live in list.ticks, keyed by ingredient: { checked, by: 'jacob' | 'caroline' }.
// Each tick is its own field, so two people ticking at once can't overwrite each other.
// ─────────────────────────────────────────────────────────────────────────────

// Lists made before ticks existed keep `checked` on the item itself
export function applyTicks(list) {
  return {
    ...list,
    items: (list.items || []).map(item => {
      const tick = list.ticks?.[item.ingredient]
      return tick ? { ...item, checked: tick.checked, tickedBy: tick.by } : item
    }),
  }
}

const nameOf   = house => house === 'jacob' ? 'Jacob' : 'Caroline'
const describe = items => items.length === 1 ? items[0].ingredient : `${items.length} items`

// What the other person changed between two versions of the same list, as short messages
export function describeChanges(prev, next, myHouse) {
  const before = new Map(prev.items.map(i => [i.ingredient, i]))
  const theirs = house => house && house !== myHouse

  const added    = next.items.filter(i => !before.has(i.ingredient) && theirs(i.addedBy))
  const changed  = next.items.filter(i => {
    const old = before.get(i.ingredient)
    return old && !!old.checked !== !!i.checked && theirs(i.tickedBy)
  })
  const got      = changed.filter(i => i.checked)
  const unticked = changed.filter(i => !i.checked)

  const messages = []
  if (got.length)      messages.push(`${nameOf(got[0].tickedBy)} got ${describe(got)}`)
  if (unticked.length) messages.push(`${nameOf(unticked[0].tickedBy)} unticked ${describe(unticked)}`)
  if (added.length)    messages.push(`${nameOf(added[0].addedBy)} added ${describe(added)}`)
  return messages
}
