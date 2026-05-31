import React, { useState } from 'react'

export default function AddStockForm({ onAdd }) {
  const [value, setValue] = useState('')

  const handleAdd = () => {
    if (!value.trim()) return
    onAdd(value)
    setValue('')
  }

  return (
    <div className="add-form">
      <input
        type="text"
        placeholder="輸入股票代號，例如 2330 或 2330.TW"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
      />
      <button onClick={handleAdd}>新增</button>
    </div>
  )
}
