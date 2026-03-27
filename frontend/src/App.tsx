import { useEffect, useMemo, useState } from 'react'
import { fetchBooks, type TitleSort } from './services/booksApi'
import type { Book } from './types/book'
import './App.css'

function App() {
  const [books, setBooks] = useState<Book[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [sort, setSort] = useState<TitleSort>('title_asc')
  const [totalPages, setTotalPages] = useState(1)
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
  }, [page, pageSize, sort, selectedCategories])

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

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize)
    setPage(1)
  }

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((selectedCategory) => selectedCategory !== category)
        : [...current, category]
    )
    setPage(1)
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
          <div className="d-flex justify-content-end align-items-center gap-3 mb-3 flex-wrap control-row">
            <label className="d-flex align-items-center gap-2">
              <span className="small">Sort by title</span>
              <select
                className="form-select form-select-sm"
                value={sort}
                onChange={(event) => setSort(event.target.value as TitleSort)}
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
                    <strong>Classification/Category:</strong> {book.classification} /{' '}
                    {book.category}
                  </p>
                  <p className="mb-1">
                    <strong>Number of Pages:</strong> {book.pageCount}
                  </p>
                  <p className="mb-0">
                    <strong>Price:</strong> {formatPrice(book.price)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <nav className="d-flex justify-content-center align-items-center gap-2 mt-4 flex-wrap pagination-row">
            <button
              className="btn btn-link text-decoration-none"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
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
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            <button
              className="btn btn-link text-decoration-none"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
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

export default App
