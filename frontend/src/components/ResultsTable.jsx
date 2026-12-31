import { useState } from 'react'
import { Download, BarChart3, TableProperties } from 'lucide-react'
import { downloadCsv } from '../services/csv'

function BarChart({ rows, label, number }) {
  const values = rows.slice(0, 20).map(row => Number(row[number]) || 0)
  const min = Math.min(...values, 0)
  const max = Math.max(...values, 0)
  const range = max - min || 1
  const zero = -min / range * 100
  return <div className="bar-chart">{rows.slice(0, 20).map((row, i) => (
    <div className="bar-row" key={i}><span>{String(row[label] ?? '—')}</span><div className="bar-track"><div style={{ left: (values[i] < 0 ? zero + values[i] / range * 100 : zero) + '%', width: (Math.abs(values[i]) / range * 100) + '%' }} /></div><strong>{row[number] ?? '—'}</strong></div>
  ))}</div>
}

export default function ResultsTable({ result }) {
  const [chart, setChart] = useState(false)
  const number = result.columns.find(c => result.data.some(row => typeof row[c] === 'number'))
  const label = result.columns.find(c => c !== number && result.data.some(row => typeof row[c] === 'string'))
  const canChart = result.data.length >= 2 && number && label
  return (
    <div className="data-section">
      <div className="data-toolbar">
        <div className="data-title"><TableProperties size={17} /> Query data</div>
        <div className="toolbar-actions">
          {canChart && <button className="small-button" onClick={() => setChart(!chart)}><BarChart3 size={15} /> {chart ? 'Show table' : 'Show chart'}</button>}
          <button className="small-button" onClick={() => downloadCsv(result)}><Download size={15} /> CSV</button>
        </div>
      </div>
      {!result.data.length ? <p className="empty-data">The query returned no rows.</p> :
        chart && canChart ? <BarChart rows={result.data} label={label} number={number} /> :
        <div className="table-scroll"><table><thead><tr>{result.columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{result.data.map((row, i) => <tr key={i}>{result.columns.map(c => <td key={c}>{row[c] == null ? '—' : String(row[c])}</td>)}</tr>)}</tbody>
        </table></div>}
    </div>
  )
}

