import type { Book, BooksResponse } from '../types/book'

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

function apiUrl(path: string): string {
  return apiBase ? `${apiBase}${path}` : path
}

export type TitleSort = 'title_asc' | 'title_desc'

export type BooksListSort = TitleSort | 'id_asc'

export async function fetchBooks(
  page: number,
  pageSize: number,
  sort: BooksListSort,
  categories: string[] = []
): Promise<BooksResponse> {
  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
    sort,
  })
  categories.forEach((category) => {
    params.append('categories', category)
  })

  const response = await fetch(apiUrl(`/api/books?${params.toString()}`))

  if (!response.ok) {
    throw new Error(`Book API request failed (${response.status})`)
  }

  return response.json()
}

export async function createBook(book: Omit<Book, 'bookId'> & { bookId?: number }): Promise<Book> {
  const payload = { ...book, bookId: book.bookId ?? 0 }
  const response = await fetch(apiUrl('/api/books'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Create book failed (${response.status})`)
  }

  return response.json()
}

export async function updateBook(bookId: number, book: Book): Promise<Book> {
  const response = await fetch(apiUrl(`/api/books/${bookId}`), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  })

  if (!response.ok) {
    throw new Error(`Update book failed (${response.status})`)
  }

  return response.json()
}

export async function deleteBook(bookId: number): Promise<void> {
  const response = await fetch(apiUrl(`/api/books/${bookId}`), {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error(`Delete book failed (${response.status})`)
  }
}
