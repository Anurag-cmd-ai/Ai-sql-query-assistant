import { useState } from 'react'
import { Database, ChevronDown, Table2, SlidersHorizontal, Layers3 } from 'lucide-react'

export default function Sidebar({ connected, tables, maxRows, setMaxRows }) {
  const [expanded, setExpanded] = useState({})
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><Layers3 size={23} strokeWidth={2.1} /></div>
        <div><div className="brand-name">Query Studio</div><div className="brand-sub">AI SQL WORKSPACE</div></div>
      </div>
      <div className="sidebar-content">
        <div className="side-label">CONNECTION</div>
        <div className="connection-box">
          <div className="connection-icon"><Database size={19} /></div>
          <div><strong>SQLite database</strong><div className="connection-state"><span className={'dot ' + (connected ? 'online' : 'offline')} />{connected ? 'Connected' : 'Disconnected'}</div></div>
        </div>
        <div className="side-heading"><span className="side-label">DATABASE TABLES</span><span className="side-count">{tables.length}</span></div>
        <div className="table-list">
          {tables.map(table => (
            <div className="side-table" key={table.table}>
              <button className="table-toggle" onClick={() => setExpanded(old => ({ ...old, [table.table]: !old[table.table] }))} aria-expanded={!!expanded[table.table]}>
                <Table2 size={16} /><span>{table.table}</span><ChevronDown size={15} className={expanded[table.table] ? 'rotate' : ''} />
              </button>
              {expanded[table.table] && <div className="column-list">
                <div className="row-count">{table.rows} rows</div>
                {table.columns.map(column => <div key={column}>{column}</div>)}
              </div>}
            </div>
          ))}
          {!tables.length && <p className="side-empty">No tables available.</p>}
        </div>
        <div className="settings">
          <div className="side-label">QUERY SETTINGS</div>
          <label className="setting-label" htmlFor="max-rows"><SlidersHorizontal size={16} /> Maximum rows</label>
          <select id="max-rows" value={maxRows} onChange={e => setMaxRows(Number(e.target.value))}>
            {[10, 50, 100, 200, 500].map(n => <option key={n} value={n}>{n} rows</option>)}
          </select>
        </div>
      </div>
      <div className="sidebar-footer"><span className="footer-mark">Q</span><span>SQL workspace</span><span className="version">v1.0</span></div>
    </aside>
  )
}

