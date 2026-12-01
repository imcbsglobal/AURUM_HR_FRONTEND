import { useMemo, useState } from 'react'

const PAGE_SIZES = [10, 20, 50, 100, 'all']

export function useTablePagination(rows, defaultPageSize = 20) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const total = rows.length
  const pageCount = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(total / pageSize))
  const activePage = Math.min(page, pageCount)
  const start = pageSize === 'all' ? 0 : (activePage - 1) * pageSize

  const pageRows = useMemo(
    () => (pageSize === 'all' ? rows : rows.slice(start, start + pageSize)),
    [rows, pageSize, start],
  )

  const setRowsPerPage = (value) => {
    setPageSize(value === 'all' ? 'all' : Number(value))
    setPage(1)
  }

  return {
    page: activePage,
    pageCount,
    pageRows,
    pageSize,
    setPage,
    setRowsPerPage,
    start,
    total,
    from: total ? start + 1 : 0,
    to: Math.min(start + pageRows.length, total),
  }
}

export function TablePagination({ pagination, itemLabel = 'records', showPageSize = true }) {
  const {
    page,
    pageCount,
    pageSize,
    setPage,
    setRowsPerPage,
    total,
    from,
    to,
  } = pagination

  return (
    <nav className="table-pagination" aria-label={`${itemLabel} pagination`}>
      {showPageSize && (
        <label className="table-pagination__size">
          <span>Rows</span>
          <select value={pageSize} onChange={(event) => setRowsPerPage(event.target.value)} aria-label={`Rows per page for ${itemLabel}`}>
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>{size === 'all' ? 'All' : size}</option>
            ))}
          </select>
        </label>
      )}

      <span className="table-pagination__summary" aria-live="polite">
        {from}–{to} of {total}
      </span>

      <div className="table-pagination__controls">
        <button type="button" onClick={() => setPage(page - 1)} disabled={page <= 1} aria-label="Previous page">‹</button>
        <span>{page} / {pageCount}</span>
        <button type="button" onClick={() => setPage(page + 1)} disabled={page >= pageCount} aria-label="Next page">›</button>
      </div>
    </nav>
  )
}
