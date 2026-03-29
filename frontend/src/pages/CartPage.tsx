import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import type { CartItem } from '../types/CartItem'

function CartPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { cart, clearCart, removeFromCart, totalPrice, totalQuantity, updateQuantity } = useCart()

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price)

  const returnToFromState = (location.state as { returnTo?: string } | null)?.returnTo
  const returnToFromSession = window.sessionStorage.getItem('mission11_return_to')
  const returnTo = returnToFromState ?? returnToFromSession ?? '/'

  return (
    <main className="container py-5 bookstore-page">
      <h1 className="text-center mb-4 fw-semibold page-title">Your cart</h1>

      <div className="cart-shell mx-auto">
        {cart.length === 0 ? (
          <p className="mb-0 text-center">Your cart is empty.</p>
        ) : (
          <>
            <div className="cart-table-wrap">
              <table className="table align-middle mb-0 cart-table">
                <thead>
                  <tr>
                    <th scope="col">Book</th>
                    <th scope="col">Price</th>
                    <th scope="col">Quantity</th>
                    <th scope="col">Subtotal</th>
                    <th scope="col" />
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item: CartItem) => (
                    <tr key={item.bookId}>
                      <td>{item.title}</td>
                      <td>{formatPrice(item.price)}</td>
                      <td>
                        <input
                          className="form-control form-control-sm cart-qty-input"
                          min={1}
                          onChange={(event) =>
                            updateQuantity(item.bookId, Number(event.target.value) || 1)
                          }
                          type="number"
                          value={item.quantity}
                        />
                      </td>
                      <td>{formatPrice(item.price * item.quantity)}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-light"
                          onClick={() => removeFromCart(item.bookId)}
                          type="button"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4">
              <div>
                <p className="mb-1">
                  <strong>Total Quantity:</strong> {totalQuantity}
                </p>
                <p className="mb-0">
                  <strong>Total Price:</strong> {formatPrice(totalPrice)}
                </p>
              </div>
              <button className="btn btn-sm btn-outline-danger" onClick={clearCart} type="button">
                Clear Cart
              </button>
            </div>
          </>
        )}

        <div className="d-flex justify-content-end mt-4">
          <button
            className="btn btn-primary continue-shopping-btn"
            onClick={() => navigate(returnTo)}
            type="button"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </main>
  )
}

export default CartPage
