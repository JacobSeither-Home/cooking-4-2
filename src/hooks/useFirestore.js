import { useState, useEffect, useCallback } from 'react'
import {
  collection, doc, query, where, orderBy, limit,
  addDoc, setDoc, updateDoc, deleteDoc,
  onSnapshot, getDocs, serverTimestamp,
  arrayUnion, arrayRemove, FieldPath, deleteField,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from './useAuth'
import { applyTicks } from '../services/groceryUpdates'

// ── Recipes ──────────────────────────────────────────────────────────────────
export function useRecipes() {
  const [recipes, setRecipes]   = useState([])
  const [loading, setLoading]   = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'recipes'), orderBy('savedAt', 'desc'), limit(100))
    const unsub = onSnapshot(q, snap => {
      setRecipes(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [user])

  const saveRecipe = useCallback(async (recipe) => {
    const ref = collection(db, 'recipes')
    return addDoc(ref, { ...recipe, savedBy: user.uid, savedAt: serverTimestamp() })
  }, [user])

  const deleteRecipe = useCallback(async (id) => {
    await deleteDoc(doc(db, 'recipes', id))
  }, [])

  const updateRecipe = useCallback(async (id, data) => {
    await updateDoc(doc(db, 'recipes', id), data)
  }, [])

  return { recipes, loading, saveRecipe, deleteRecipe, updateRecipe }
}

// ── Meal Plan ─────────────────────────────────────────────────────────────────
export function useMealPlan() {
  const [plans, setPlans]   = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'mealPlans'), orderBy('date', 'asc'))
    const unsub = onSnapshot(q, snap => {
      setPlans(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [user])

  const addPlan = useCallback(async (plan) => {
    return addDoc(collection(db, 'mealPlans'), {
      ...plan, createdBy: user.uid, createdAt: serverTimestamp()
    })
  }, [user])

  const removePlan = useCallback(async (id) => {
    await deleteDoc(doc(db, 'mealPlans', id))
  }, [])

  const updatePlan = useCallback(async (id, data) => {
    await updateDoc(doc(db, 'mealPlans', id), data)
  }, [])

  return { plans, loading, addPlan, removePlan, updatePlan }
}

// ── Grocery Lists ─────────────────────────────────────────────────────────────
export function useGroceryLists() {
  const [lists, setLists]   = useState([])
  const [loading, setLoading] = useState(true)
  const { user, profile } = useAuth()
  const myHouse = profile?.house || null

  useEffect(() => {
    if (!user) return
    const q = query(collection(db, 'groceryLists'), orderBy('createdAt', 'desc'), limit(10))
    const unsub = onSnapshot(q, snap => {
      setLists(snap.docs.map(d => applyTicks({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [user])

  const createList = useCallback(async (name, mealPlanIds, items) => {
    return addDoc(collection(db, 'groceryLists'), {
      name, mealPlanIds, items: items.map(i => ({ ...i, addedBy: myHouse })), createdBy: user.uid, createdAt: serverTimestamp()
    })
  }, [user, myHouse])

  // Writes only this item's tick, so two people shopping at once can't undo each other's
  const toggleItem = useCallback(async (listId, ingredient, checked) => {
    await updateDoc(
      doc(db, 'groceryLists', listId),
      new FieldPath('ticks', ingredient), { checked, by: myHouse }
    )
  }, [myHouse])

  const deleteList = useCallback(async (id) => {
    await deleteDoc(doc(db, 'groceryLists', id))
  }, [])

  // Merge a single meal's grocery items into the most recent list (or create one).
  // Tracks recipeIds on each item so removal can target the right items later.
  const mergeIntoList = useCallback(async (planId, newItems) => {
    if (lists.length === 0) {
      return addDoc(collection(db, 'groceryLists'), {
        name: 'My Grocery List',
        mealPlanIds: [planId],
        items: newItems.map(i => ({ ...i, addedBy: myHouse })),
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      })
    }

    // Merge into most recent list
    const target  = lists[0]
    const listRef = doc(db, 'groceryLists', target.id)
    const existing = [...(target.items || [])]
    const clearedTicks = []   // a newly added item must not inherit an old tick

    for (const item of newItems) {
      const idx = existing.findIndex(i => i.ingredient === item.ingredient)
      if (idx >= 0) {
        const ex = existing[idx]
        const qa = parseFloat(ex.quantity) || 0
        const qb = parseFloat(item.quantity) || 0
        const combined = ex.unit === item.unit
          ? String(qa + qb)
          : `${ex.quantity || ''} + ${item.quantity || ''}`.trim().replace(/^\+\s*/, '')
        // Union recipeIds so we can track which recipes contributed this item
        const mergedRecipeIds = [
          ...new Set([...(ex.recipeIds || []), ...(item.recipeIds || [])])
        ]
        existing[idx] = { ...ex, quantity: combined, recipeIds: mergedRecipeIds }
      } else {
        existing.push({ ...item, addedBy: myHouse })
        clearedTicks.push(new FieldPath('ticks', item.ingredient), deleteField())
      }
    }

    await updateDoc(
      listRef,
      'items', existing,
      'mealPlanIds', arrayUnion(planId),
      ...clearedTicks
    )
  }, [lists, user, myHouse])

  // Remove a plan's ingredients from all lists.
  // Items whose recipeIds only included this recipe are removed entirely.
  // Items shared with other recipes just have this recipeId stripped.
  // Falls back to just delinking the plan for items that predate recipeId tracking.
  const removePlanFromList = useCallback(async (planId, recipeId) => {
    const matching = lists.filter(l => l.mealPlanIds?.includes(planId))
    await Promise.all(matching.map(async l => {
      let updatedItems = l.items
      if (recipeId) {
        updatedItems = l.items
          .map(item => {
            const ids = item.recipeIds || []
            // Item not linked to this recipe — leave it alone
            if (!ids.includes(recipeId)) return item
            const remaining = ids.filter(id => id !== recipeId)
            // No other recipes claim this item — remove it
            if (remaining.length === 0) return null
            // Other recipes still need it — just delink this recipe
            return { ...item, recipeIds: remaining }
          })
          .filter(Boolean)
      }
      await updateDoc(doc(db, 'groceryLists', l.id), {
        items: updatedItems,
        mealPlanIds: arrayRemove(planId),
      })
    }))
  }, [lists])

  return { lists, loading, createList, toggleItem, deleteList, mergeIntoList, removePlanFromList }
}

// ── Pantry ────────────────────────────────────────────────────────────────────
export function usePantry(houseId) {
  const [items, setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  // houseId = 'jacob' | 'caroline'
  const ownerId = houseId || user?.uid

  useEffect(() => {
    if (!ownerId) return
    // Use a shared pantry doc per house (keyed by house name for cross-user access)
    const q = query(collection(db, 'pantry', ownerId, 'items'), orderBy('name'))
    const unsub = onSnapshot(q, snap => {
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [ownerId])

  const addItem = useCallback(async (item) => {
    return addDoc(collection(db, 'pantry', ownerId, 'items'), {
      ...item, addedAt: serverTimestamp()
    })
  }, [ownerId])

  const removeItem = useCallback(async (id) => {
    await deleteDoc(doc(db, 'pantry', ownerId, 'items', id))
  }, [ownerId])

  const updateItem = useCallback(async (id, data) => {
    await updateDoc(doc(db, 'pantry', ownerId, 'items', id), data)
  }, [ownerId])

  return { items, loading, addItem, removeItem, updateItem }
}

// ── Sites Settings ────────────────────────────────────────────────────────────
export function useSites() {
  const [sites, setSites]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ref  = doc(db, 'settings', 'sites')
    const unsub = onSnapshot(ref, async snap => {
      if (snap.exists()) {
        setSites(snap.data().sites || [])
      } else {
        // Initialize with default sites
        await setDoc(ref, { sites: DEFAULT_SITES })
        setSites(DEFAULT_SITES)
      }
      setLoading(false)
    })
    return unsub
  }, [])

  const saveSites = useCallback(async (newSites) => {
    await setDoc(doc(db, 'settings', 'sites'), { sites: newSites })
  }, [])

  return { sites, loading, saveSites }
}

// ── Access list ───────────────────────────────────────────────────────────────
// Emails allowed to use the app besides the owner; enforced by firestore.rules
export function useAccess() {
  const [emails, setEmails] = useState([])

  useEffect(() => {
    return onSnapshot(doc(db, 'settings', 'access'), snap => setEmails(snap.data()?.emails || []))
  }, [])

  const addEmail = useCallback((email) =>
    setDoc(doc(db, 'settings', 'access'), { emails: arrayUnion(email) }, { merge: true }), [])

  const removeEmail = useCallback((email) =>
    setDoc(doc(db, 'settings', 'access'), { emails: arrayRemove(email) }, { merge: true }), [])

  return { emails, addEmail, removeEmail }
}

// ── Default recipe sites ──────────────────────────────────────────────────────
export const DEFAULT_SITES = [
  { id: 'seriouseats',     domain: 'www.seriouseats.com',    name: 'Serious Eats',        searchPath: '/search?q=', enabled: true, genres: ['all'], minRating: 0 },
  { id: 'budgetbytes',     domain: 'www.budgetbytes.com',    name: 'Budget Bytes',        searchPath: '/?s=',       enabled: true, genres: ['all'], minRating: 0 },
  { id: 'halfbakedharvest',domain: 'www.halfbakedharvest.com',name: 'Half Baked Harvest', searchPath: '/?s=',       enabled: true, genres: ['all'], minRating: 0 },
  { id: 'smittenkitchen',  domain: 'smittenkitchen.com',     name: 'Smitten Kitchen',     searchPath: '/?s=',       enabled: true, genres: ['all'], minRating: 0 },
  { id: 'allrecipes',      domain: 'www.allrecipes.com',     name: 'AllRecipes',          searchPath: '/search?q=', enabled: true, genres: ['all'], minRating: 0 },
  { id: 'food52',          domain: 'food52.com',             name: 'Food52',              searchPath: '/recipes/search?q=', enabled: true, genres: ['all'], minRating: 0 },
  { id: 'thekitchn',       domain: 'www.thekitchn.com',      name: 'The Kitchn',         searchPath: '/recipes?q=', enabled: true, genres: ['all'], minRating: 0 },
  { id: 'bonappetit',      domain: 'www.bonappetit.com',     name: 'Bon Appétit',        searchPath: '/search?q=', enabled: true, genres: ['all'], minRating: 0 },
  { id: 'minimalistbaker', domain: 'minimalistbaker.com',    name: 'Minimalist Baker',    searchPath: '/?s=',       enabled: true, genres: ['all'], minRating: 0 },
]
