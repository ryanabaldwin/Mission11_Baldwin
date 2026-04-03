import { NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function SiteNavbar() {
  const { totalQuantity } = useCart()

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? 'active' : ''}`

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bookstore-navbar">
      <div className="container-fluid">
        <NavLink className="navbar-brand fw-semibold" end to="/">
          Online Bookstore
        </NavLink>
        <button
          aria-controls="bookstoreNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
          className="navbar-toggler bookstore-navbar-toggler"
          data-bs-target="#bookstoreNavbar"
          data-bs-toggle="collapse"
          type="button"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="bookstoreNavbar">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <NavLink className={navLinkClass} end to="/">
                Books
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/adminbooks">
                Admin
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/cart">
                Cart
                {totalQuantity > 0 ? (
                  <span className="badge text-bg-primary ms-1 align-middle">{totalQuantity}</span>
                ) : null}
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default SiteNavbar
