import React from 'react'

export default function StockList({ stocks = [], loading = false, onDelete }) {
  return (
    <div className="card">
      <table className="stock-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Symbol</th>
            <th>Name</th>
            <th>Price</th>
            <th>Open</th>
            <th>High</th>
            <th>Low</th>
            <th>Prev Close</th>
            <th>Volume</th>
            <th>Timestamp</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {loading && stocks.length === 0 && (
            <tr><td colSpan={11}>Loading...</td></tr>
          )}
          {stocks.map((s, i) => {
            const name = s.name ?? s.shortName ?? s.longName ?? '-'
            const price = s.price ?? s.close ?? s.regularMarketPrice ?? '-'
            const open = s.open ?? s.regularMarketOpen ?? '-'
            const high = s.high ?? s.regularMarketDayHigh ?? '-'
            const low = s.low ?? s.regularMarketDayLow ?? '-'
            const prev = s.previousClose ?? s.regularMarketPreviousClose ?? '-'
            const vol = s.volume ?? '-'
            const ts = s.timestamp ?? '-'
            const src = s.source ?? '-'
            return (
              <tr key={s.symbol}>
                <td>#{14243 + i}</td>
                <td className="symbol">{s.symbol}</td>
                <td>
                  <a href={`/stock/${encodeURIComponent(s.symbol)}`}>{name}</a>
                </td>
                <td>{price}</td>
                <td>{open}</td>
                <td>{high}</td>
                <td>{low}</td>
                <td>{prev}</td>
                <td>{vol}</td>
                <td>{ts}</td>
                <td>{src}</td>
                <td>
                  <button className="delete-btn" onClick={() => onDelete && onDelete(s.symbol)}>
                    刪除
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
