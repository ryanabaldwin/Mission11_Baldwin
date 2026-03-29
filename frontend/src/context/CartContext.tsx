import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import type { Book } from '../types/book'
import type { CartItem } from '../types/CartItem'

interface CartContextType {
  cart: CartItem[]
  addToCart: (book: Book) => void
  updateQuantity: (bookId: number, quantity: number) => void
  removeFromCart: (bookId: number) => void
  clearCart: () => void
  totalQuantity: number
  totalPrice: number
}

const SESSION_STORAGE_KEY = 'mission11_cart'
const CartContext = createContext<CartContextType | undefined>(undefined)

function readCartFromSessionStorage(): CartItem[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const savedCart = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (!savedCart) {
      return []
    }

    const parsed = JSON.parse(savedCart) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>(readCartFromSessionStorage)

  useEffect(() => {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const addToCart = (book: Book) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.bookId === book.bookId)
      if (existingItem) {
        return currentCart.map((item) =>
          item.bookId === book.bookId ? { ...item, quantity: item.quantity + 1 } : item
        )
      }

      return [
        ...currentCart,
        {
          bookId: book.bookId,
          title: book.title,
          price: book.price,
          quantity: 1,
        },
      ]
    })
  }

  const updateQuantity = (bookId: number, quantity: number) => {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.bookId === bookId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    )
  }

  const removeFromCart = (bookId: number) => {
    setCart((currentCart) => currentCart.filter((item) => item.bookId !== bookId))
  }

  const clearCart = () => {
    setCart([])
  }

  const totalQuantity = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  )
  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  )

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart, totalQuantity, totalPrice }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }

  return context
}
