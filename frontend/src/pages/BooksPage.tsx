import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import CartSummary from '../components/CartSummary'
import { useCart } from '../context/CartContext'
import { fetchBooks, type TitleSort } from '../services/booksApi'
import type { Book } from '../types/book'

const PAGE_SIZE_OPTIONS = [5, 10, 20]
const SORT_OPTIONS: TitleSort[] = ['title_asc', 'title_desc']

function parsePositiveNumber(value: string | null, fallback: number): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback
  }

  return Math.floor(parsed)
}

function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const { addToCart } = useCart()

  const [books, setBooks] = useState<Book[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const searchParamsKey = searchParams.toString()
  const page = useMemo(() => parsePositiveNumber(searchParams.get('page'), 1), [searchParamsKey])
  const rawPageSize = useMemo(
    () => parsePositiveNumber(searchParams.get('pageSize'), 5),
    [searchParamsKey]
  )
  const pageSize = PAGE_SIZE_OPTIONS.includes(rawPageSize) ? rawPageSize : 5
  const rawSort = useMemo(() => searchParams.get('sort'), [searchParamsKey])
  const sort = SORT_OPTIONS.includes(rawSort as TitleSort) ? (rawSort as TitleSort) : 'title_asc'
  const selectedCategories = useMemo(() => searchParams.getAll('category'), [searchParamsKey])
  const selectedCategoriesKey = useMemo(
    () => selectedCategories.slice().sort().join('|'),
    [selectedCategories]
  )

  useEffect(() => {
    window.sessionStorage.setItem('mission11_return_to', `${location.pathname}${location.search}`)
  }, [location.pathname, location.search])

  useEffect(() => {
    const loadBooks = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await fetchBooks(page, pageSize, sort, selectedCategories)
        setBooks(data.books)
        setTotalPages(Math.max(data.totalPages, 1))
        setCategories(data.categories)
      } catch {
        setError('Could not load books from the API. Make sure the backend is running.')
      } finally {
        setLoading(false)
      }
    }

    void loadBooks()
  }, [page, pageSize, sort, selectedCategoriesKey])

  const pageNumbers = useMemo(() => {
    const maxVisiblePages = 5
    const startPage = Math.max(1, page - 2)
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
    const adjustedStart = Math.max(1, endPage - maxVisiblePages + 1)

    return Array.from({ length: endPage - adjustedStart + 1 }, (_, index) => adjustedStart + index)
  }, [page, totalPages])

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price)

  const updateSearchParams = (updater: (params: URLSearchParams) => void) => {
    setSearchParams((current) => {
      const nextParams = new URLSearchParams(current)
      updater(nextParams)
      return nextParams
    })
  }

  const handlePageSizeChange = (newPageSize: number) => {
    updateSearchParams((params) => {
      params.set('pageSize', newPageSize.toString())
      params.set('page', '1')
    })
  }

  const handleCategoryToggle = (category: string) => {
    updateSearchParams((params) => {
      const existing = params.getAll('category')
      const nextCategories = existing.includes(category)
        ? existing.filter((item) => item !== category)
        : [...existing, category]

      params.delete('category')
      nextCategories.forEach((nextCategory) => {
        params.append('category', nextCategory)
      })
      params.set('page', '1')
    })
  }

  return (
    <main className="container py-5 bookstore-page">
      <h1 className="text-center mb-4 fw-semibold page-title">Online Bookstore</h1>

      <div className="row g-4">
        <aside className="col-lg-3">
          <div className="category-filter-panel">
            <p className="mb-2 fw-semibold">Categories</p>
            <div className="d-flex flex-column gap-2">
              {categories.map((category) => (
                <label key={category} className="form-check m-0 category-check-item">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => handleCategoryToggle(category)}
                  />
                  <span className="form-check-label">{category}</span>
                </label>
              ))}
              {categories.length === 0 ? <span className="small">No categories available.</span> : null}
            </div>
          </div>
        </aside>

        <div className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center gap-3 mb-3 flex-wrap control-row">
            <CartSummary />
            <label className="d-flex align-items-center gap-2">
              <span className="small">Sort by title</span>
              <select
                className="form-select form-select-sm"
                value={sort}
                onChange={(event) =>
                  updateSearchParams((params) => {
                    params.set('sort', event.target.value)
                    params.set('page', '1')
                  })
                }
              >
                <option value="title_asc">A to Z</option>
                <option value="title_desc">Z to A</option>
              </select>
            </label>
          </div>

          {loading ? <p className="text-center">Loading books...</p> : null}
          {error ? <p className="text-center text-danger">{error}</p> : null}

          {!loading && !error && books.length === 0 ? (
            <p className="text-center">No books found.</p>
          ) : null}

          <div className="d-flex flex-column gap-3">
            {books.map((book) => (
              <article key={book.bookId} className="card shadow-sm rounded-3 book-card">
                <div className="card-body text-center py-4 px-3">
                  <h2 className="h3 mb-3 fw-semibold">{book.title}</h2>
                  <p className="mb-1">
                    <strong>Author:</strong> {book.author}
                  </p>
                  <p className="mb-1">
                    <strong>Publisher:</strong> {book.publisher}
                  </p>
                  <p className="mb-1">
                    <strong>ISBN:</strong> {book.isbn}
                  </p>
                  <p className="mb-1">
                    <strong>Classification/Category:</strong> {book.classification} / {book.category}
                  </p>
                  <p className="mb-1">
                    <strong>Number of Pages:</strong> {book.pageCount}
                  </p>
                  <p className="mb-2">
                    <strong>Price:</strong> {formatPrice(book.price)}
                  </p>
                  <button
                    className="btn btn-sm btn-primary add-cart-btn"
                    onClick={() => addToCart(book)}
                    type="button"
                  >
                    Add to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>

          <nav className="d-flex justify-content-center align-items-center gap-2 mt-4 flex-wrap pagination-row">
            <button
              className="btn btn-link text-decoration-none"
              onClick={() =>
                updateSearchParams((params) => {
                  params.set('page', Math.max(1, page - 1).toString())
                })
              }
              disabled={page === 1}
            >
              Previous
            </button>

            {pageNumbers.map((pageNumber) => (
              <button
                key={pageNumber}
                className={`btn btn-sm ${
                  pageNumber === page ? 'btn-dark' : 'btn-outline-secondary'
                }`}
                onClick={() =>
                  updateSearchParams((params) => {
                    params.set('page', pageNumber.toString())
                  })
                }
              >
                {pageNumber}
              </button>
            ))}

            <button
              className="btn btn-link text-decoration-none"
              onClick={() =>
                updateSearchParams((params) => {
                  params.set('page', Math.min(totalPages, page + 1).toString())
                })
              }
              disabled={page === totalPages}
            >
              Next
            </button>
          </nav>

          <div className="d-flex justify-content-center align-items-center gap-2 mt-2 page-size-row">
            <span className="small">Results per page:</span>
            <select
              className="form-select form-select-sm results-select"
              value={pageSize}
              onChange={(event) => handlePageSizeChange(Number(event.target.value))}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
          </div>
        </div>
      </div>
    </main>
  )
}

export default BooksPage