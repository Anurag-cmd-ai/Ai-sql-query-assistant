import { Code2, Play } from 'lucide-react'

export default function SQLEditor({ sql, setSql, onExecute, busy, connected }) {
  const lineCount = Math.max(3, sql.split('\n').length)
  return (
    <section className="panel editor-panel">
      <div className="panel-heading">
        <div className="section-icon blue"><Code2 size={19} /></div>
        <div><h2>SQL editor</h2><p>Review or edit the query before running it.</p></div>
      </div>
      <div className="code-area">
        <div className="line-numbers" aria-hidden="true">{Array.from({ length: lineCount }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
        <textarea aria-label="SQL query" spellCheck={false} value={sql} onChange={e => setSql(e.target.value)} placeholder="Generated SQL will appear here..." rows={Math.min(Math.max(lineCount, 3), 12)} />
      </div>
      <div className="editor-actions"><span className="hint">SQLite</span><button className="secondary" onClick={onExecute} disabled={busy || !connected || !sql.trim()}><Play size={15} /> Execute query</button></div>
    </section>
  )
}

