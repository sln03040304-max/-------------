import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'atelier_cart_v1'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (product, size, quantity = 1) => {
    setItems((prev) => {
      const key = `${product.id}-${size}`
      const existing = prev.find((i) => i.key === key)
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i,
        )
      }
      return [
        ...prev,
        {
          key,
          product_id: product.id,
          name: product.name,
          slug: product.slug,
          image: product.image,
          price: product.price,
          size,
          quantity,
        },
      ]
    })
  }

  const removeItem = (key) =>
    setItems((prev) => prev.filter((i) => i.key !== key))

  const updateQuantity = (key, quantity) =>
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.max(1, quantity) } : i,
      ),
    )

  const clear = () => setItems([])

  const totals = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0)
    const sum = items.reduce((s, i) => s + i.quantity * i.price, 0)
    return { count, sum }
  }, [items])

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clear, totals }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
