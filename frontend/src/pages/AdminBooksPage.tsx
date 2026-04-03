import { useCallback, useEffect, useState } from 'react'
import { deleteBook, fetchBooks } from '../services/booksApi'
import type { Book } from '../types/book'
import Pagination from '../components/Pagination'
import NewBookForm from '../components/NewBookForm'
import EditBookForm from '../components/EditBookForm'

function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pageSize, setPageSize] = useState(10)
  const [pageNum, setPageNum] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)

  const reloadBooks = useCallback(async () => {
    const data = await fetchBooks(pageNum, pageSize, 'id_asc', [])
    setBooks(data.books)
    setTotalPages(Math.max(1, data.totalPages))
  }, [pageNum, pageSize])

  useEffect(() => {
    const load = async () => {
      try {
        setError(null)
        await reloadBooks()
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [reloadBooks])

  const handleDelete = async (bookId: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this book?')
    if (!confirmDelete) return

    try {
      await deleteBook(bookId)
      await reloadBooks()
    } catch {
      alert('Failed to delete book. Please try again.')
    }
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price)

  if (loading) {
    return (
      <main className="container py-5 bookstore-page">
        <p className="text-center">Loading books...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="container py-5 bookstore-page">
        <p className="text-center text-danger">Error: {error}</p>
      </main>
    )
  }

  return (
    <main className="container py-5 bookstore-page">
      <h1 className="text-center mb-4 fw-semibold page-title">Admin - Books</h1>

      <div className="d-flex justify-content-center mb-3">
        {!showForm ? (
          <button type="button" className="btn btn-success" onClick={() => setShowForm(true)}>
            Add Book
          </button>
        ) : null}
      </div>

      {showForm ? (
        <NewBookForm
          onSuccess={async () => {
            setShowForm(false)
            try {
              await reloadBooks()
            } catch {
              setError('Could not refresh list.')
            }
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : null}

      {editingBook ? (
        <EditBookForm
          book={editingBook}
          onSuccess={async () => {
            setEditingBook(null)
            try {
              await reloadBooks()
            } catch {
              setError('Could not refresh list.')
            }
          }}
          onCancel={() => setEditingBook(null)}
        />
      ) : null}

      <div className="table-responsive">
        <table className="table table-bordered table-striped table-sm align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Category</th>
              <th>Classification</th>
              <th>Author</th>
              <th>Publisher</th>
              <th>ISBN</th>
              <th>Pages</th>
              <th>Price</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.bookId}>
                <td className="text-center">{b.bookId}</td>
                <td>{b.title}</td>
                <td>{b.category}</td>
                <td>{b.classification}</td>
                <td>{b.author}</td>
                <td>{b.publisher}</td>
                <td>{b.isbn}</td>
                <td className="text-center">{b.pageCount}</td>
                <td>{formatPrice(b.price)}</td>
                <td style={{ minWidth: '6.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm w-100 mb-1"
                    onClick={() => setEditingBook(b)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm w-100"
                    onClick={() => handleDelete(b.bookId)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={pageNum}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPageNum}
        onPageSizeChange={(size) => {
          setPageSize(size)
          setPageNum(1)
        }}
      />
    </main>
  )
}

export default AdminBooksPage
