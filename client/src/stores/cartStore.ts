import { create } from 'zustand'

export type CartItem = {
  id: string
  menuItemId: string
  name: string
  price: number
  qty: number
  imageUrl?: string
}

type CartState = {
  items: CartItem[]
  subtotal: number
  addItem: (item: CartItem) => void
  updateQuantity: (menuItemId: string, qty: number) => void
  removeItem: (menuItemId: string) => void
  clear: () => void
}

const calculateSubtotal = (items: CartItem[]) =>
  items.reduce((total, item) => total + item.price * item.qty, 0)

export const useCartStore = create<CartState>((set) => ({
  items: [],
  subtotal: 0,
  addItem: (item) => {
    set((state) => {
      const existing = state.items.find((entry) => entry.menuItemId === item.menuItemId)
      const updatedItems = existing
        ? state.items.map((entry) =>
            entry.menuItemId === item.menuItemId
              ? { ...entry, qty: entry.qty + item.qty }
              : entry
          )
        : [...state.items, item]
      return {
        items: updatedItems,
        subtotal: calculateSubtotal(updatedItems)
      }
    })
  },
  updateQuantity: (menuItemId, qty) => {
    set((state) => {
      const updatedItems = state.items
        .map((entry) =>
          entry.menuItemId === menuItemId ? { ...entry, qty: Math.max(qty, 1) } : entry
        )
        .filter((entry) => entry.qty > 0)
      return {
        items: updatedItems,
        subtotal: calculateSubtotal(updatedItems)
      }
    })
  },
  removeItem: (menuItemId) => {
    set((state) => {
      const updatedItems = state.items.filter((item) => item.menuItemId !== menuItemId)
      return {
        items: updatedItems,
        subtotal: calculateSubtotal(updatedItems)
      }
    })
  },
  clear: () => set({ items: [], subtotal: 0 })
}))

export const useCartCount = () => {
  return useCartStore((state) => state.items.reduce((total, item) => total + item.qty, 0))
}

export const useCartSubtotal = () => useCartStore((state) => state.subtotal)

