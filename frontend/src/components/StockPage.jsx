import React, { useEffect, useRef, useState } from 'react'
import { createChart } from 'lightweight-charts'

const BACKEND = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'

function parseSymbolFromPath() {
  const parts = window.location.pathname.split('/')
  return parts.length >= 3 ? decodeURIComponent(parts[2]) : null
}

export default function StockPage({ symbol: propSymbol }) {
  const symbol = propSymbol || parseSymbolFromPath()
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    let resizeObserver = null

    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`${BACKEND}/quote/history/${encodeURIComponent(symbol)}?period=1d&interval=1m`)
        if (!res.ok) throw new Error(await res.text())
        const data = await res.json()

        const candles = data
          .map((d) => {
            const t = Math.floor(new Date(d.timestamp).getTime() / 1000)
            return { time: t, open: d.open, high: d.high, low: d.low, close: d.close }
          })
          .filter((p) => p.time && p.open != null && p.close != null)

        const volumes = data
          .map((d) => {
            const t = Math.floor(new Date(d.timestamp).getTime() / 1000)
            return { time: t, value: d.volume || 0 }
          })
          .filter((p) => p.time)

        if (!containerRef.current) return

        // cleanup previous
        if (chartRef.current) {
          chartRef.current.remove()
          chartRef.current = null
        }

        const chart = createChart(containerRef.current, { width: containerRef.current.clientWidth, height: 420 })
        chartRef.current = chart

        const candleSeries = chart.addCandlestickSeries()
        candleSeries.setData(candles)

        const volumeSeries = chart.addHistogramSeries({
          priceFormat: { type: 'volume' },
          scaleMargins: { top: 0.8, bottom: 0 },
        })
        volumeSeries.setData(volumes)

        // responsive
        resizeObserver = new ResizeObserver(() => {
          if (containerRef.current && chartRef.current) {
            chartRef.current.applyOptions({ width: containerRef.current.clientWidth })
          }
        })
        resizeObserver.observe(containerRef.current)
      } catch (err) {
        console.error(err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()

    return () => {
      mounted = false
      if (resizeObserver && containerRef.current) resizeObserver.disconnect()
      if (chartRef.current) {
        chartRef.current.remove()
        chartRef.current = null
      }
    }
  }, [symbol])

  return (
    <div className="stock-page">
      <div style={{ marginBottom: 12 }}>
        <button onClick={() => window.history.back()}>Back</button>
        <strong style={{ marginLeft: 12 }}>{symbol}</strong>
      </div>
      <div ref={containerRef} style={{ width: '100%', minHeight: 420 }}>
        {loading && <div>Loading chart...</div>}
      </div>
    </div>
  )
}
