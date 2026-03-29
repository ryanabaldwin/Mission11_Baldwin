import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const CartSummary = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { totalPrice, totalQuantity } = useCart()

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price)

  const returnTo = `${location.pathname}${location.search}`

  return (
    <button
      className="cart-summary-button"
      onClick={() => navigate('/cart', { state: { returnTo } })}
      type="button"
    >
      <span className="cart-summary-title">Cart</span>
      <span className="cart-summary-meta">
        Qty: {totalQuantity} | {formatPrice(totalPrice)}
      </span>
    </button>
  )
}

export default CartSummary
