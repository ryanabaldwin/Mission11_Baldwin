import { useState } from 'react'
import { createBook } from '../services/booksApi'
import type { Book } from '../types/book'

interface NewBookFormProps {
  onSuccess: () => void
  onCancel: () => void
}

const emptyBook: Book = {
  bookId: 0,
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  category: '',
  pageCount: 0,
  price: 0,
}

function NewBookForm({ onSuccess, onCancel }: NewBookFormProps) {
  const [formData, setFormData] = useState<Book>(emptyBook)

  const handleChangeText = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleChangeNumber = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const parsed = value === '' ? 0 : Number(value)
    setFormData((prev) => ({ ...prev, [name]: Number.isFinite(parsed) ? parsed : 0 }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createBook({ ...formData, bookId: 0 })
    onSuccess()
  }

  return (
    <form className="mb-4 p-3 border border-secondary rounded" onSubmit={handleSubmit}>
      <h2 className="h5 mb-3">Add New Book</h2>
      <div className="row g-2">
        <div className="col-md-6">
          <label className="form-label small">
            Title
            <input
              className="form-control form-control-sm"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChangeText}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            Author
            <input
              className="form-control form-control-sm"
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChangeText}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            Publisher
            <input
              className="form-control form-control-sm"
              type="text"
              name="publisher"
              value={formData.publisher}
              onChange={handleChangeText}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            ISBN
            <input
              className="form-control form-control-sm"
              type="text"
              name="isbn"
              value={formData.isbn}
              onChange={handleChangeText}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            Classification
            <input
              className="form-control form-control-sm"
              type="text"
              name="classification"
              value={formData.classification}
              onChange={handleChangeText}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            Category
            <input
              className="form-control form-control-sm"
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChangeText}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            Page count
            <input
              className="form-control form-control-sm"
              type="number"
              name="pageCount"
              min={0}
              value={formData.pageCount}
              onChange={handleChangeNumber}
              required
            />
          </label>
        </div>
        <div className="col-md-6">
          <label className="form-label small">
            Price
            <input
              className="form-control form-control-sm"
              type="number"
              name="price"
              min={0}
              step="0.01"
              value={formData.price}
              onChange={handleChangeNumber}
              required
            />
          </label>
        </div>
      </div>
      <div className="d-flex gap-2 mt-3">
        <button type="submit" className="btn btn-success btn-sm">
          Add Book
        </button>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default NewBookForm
