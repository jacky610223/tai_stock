import React, { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import StockList from './components/StockList'
import AddStockForm from './components/AddStockForm'
import StockPage from './components/StockPage'

const BACKEND = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

export default function App() {
  // simple client-side routing: /stock/:symbol -> StockPage
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/'
  if (pathname.startsWith('/stock/')) {
    return <StockPage />
  }
  const [stocks, setStocks] = useState([])
  const [loading, setLoading] = useState(false)

  const loadDashboard = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${BACKEND}/dashboard/stocks`)
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setStocks(data)
    } catch (err) {
      console.error(err)
      setStocks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const addStock = async (symbol) => {
    setLoading(true)
    try {
      const res = await fetch(`${BACKEND}/dashboard/stocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setStocks((prev) => (prev.some((p) => p.symbol === data.symbol) ? prev : [...prev, data]))
    } catch (err) {
      alert(`新增失敗：${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const deleteStock = async (symbol) => {
    try {
      const res = await fetch(`${BACKEND}/dashboard/stocks/${encodeURIComponent(symbol)}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await res.text())
      setStocks((prev) => prev.filter((p) => p.symbol !== symbol))
    } catch (err) {
      alert(`刪除失敗：${err.message}`)
    }
  }

  return (
    <div className="app">
      <Sidebar />
      <div className="content">
        <div className="content-header">
          <AddStockForm onAdd={addStock} />
        </div>
        <StockList stocks={stocks} loading={loading} onDelete={deleteStock} />
      </div>
    </div>
  )
}
