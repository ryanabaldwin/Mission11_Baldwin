interface PaginationProps {
  currentPage: number
  totalPages: number
  pageSize: number
  onPageChange: (newPage: number) => void
  onPageSizeChange: (newSize: number) => void
}

function Pagination({
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  return (
    <div className="d-flex flex-column align-items-center gap-3 mt-4">
      <div className="d-flex flex-wrap justify-content-center align-items-center gap-2">
        <button
          type="button"
          className="btn btn-sm btn-outline-light"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            className={`btn btn-sm ${currentPage === pageNum ? 'btn-dark' : 'btn-outline-secondary'}`}
            onClick={() => onPageChange(pageNum)}
            disabled={currentPage === pageNum}
          >
            {pageNum}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm btn-outline-light"
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
      <label className="d-flex align-items-center gap-2 small">
        <span>Results per page:</span>
        <select
          className="form-select form-select-sm"
          style={{ width: 'auto' }}
          value={pageSize}
          onChange={(event) => {
            onPageSizeChange(Number(event.target.value))
            onPageChange(1)
          }}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </label>
    </div>
  )
}

export default Pagination
