import React from 'react'

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="logo">AI-RAN RCA</div>
        <nav className="nav">
          <ul>
            <li className="nav-item active">Dashboard</li>
          </ul>
        </nav>
      </div>
      <div className="sidebar-footer">v1.0.0</div>
    </aside>
  )
}
