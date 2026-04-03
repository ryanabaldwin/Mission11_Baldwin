import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import SiteNavbar from './components/SiteNavbar'
import AdminBooksPage from './pages/AdminBooksPage'
import BooksPage from './pages/BooksPage'
import CartPage from './pages/CartPage'

function App() {
  return (
    <>
      <SiteNavbar />
      <Routes>
        <Route path="/" element={<BooksPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/adminbooks" element={<AdminBooksPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
