import { Modal } from 'bootstrap'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import type { CartItem } from '../types/CartItem'

function cleanupModalBackdrop() {
  document.querySelectorAll('.modal-backdrop').forEach((node) => node.remove())
  document.body.classList.remove('modal-open')
  document.body.style.removeProperty('padding-right')
  document.body.style.removeProperty('overflow')
}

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

  const handleConfirmClearCart = () => {
    const modalElement = document.getElementById('clearCartModal')
    if (!modalElement) {
      clearCart()
      return
    }

    const handleHidden = () => {
      clearCart()
      cleanupModalBackdrop()
    }

    modalElement.addEventListener('hidden.bs.modal', handleHidden, { once: true })
    Modal.getOrCreateInstance(modalElement).hide()
  }

  return (
    <>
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
                            className="btn btn-sm btn-outline-danger"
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
                <button
                  className="btn btn-sm btn-outline-danger"
                  data-bs-target="#clearCartModal"
                  data-bs-toggle="modal"
                  type="button"
                >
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

      <div
        aria-hidden="true"
        aria-labelledby="clearCartModalLabel"
        className="modal fade bookstore-modal"
        id="clearCartModal"
        tabIndex={-1}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h1 className="modal-title fs-5" id="clearCartModalLabel">
                Clear cart?
              </h1>
              <button
                aria-label="Close"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                type="button"
              />
            </div>
            <div className="modal-body">
              <p className="mb-0">
                This will remove every book from your cart for this browser session. You can cancel
                if you want to keep your items.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline-light" data-bs-dismiss="modal" type="button">
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirmClearCart} type="button">
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default CartPage
