import type { BooksResponse } from '../types/book'

export type TitleSort = 'title_asc' | 'title_desc'

export async function fetchBooks(
  page: number,
  pageSize: number,
  sort: TitleSort,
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

  const response = await fetch(`/api/books?${params.toString()}`)

  if (!response.ok) {
    throw new Error(`Book API request failed (${response.status})`)
  }

  return response.json()
}
