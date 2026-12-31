import { MessageSquareText, Rows3, Columns3, Timer } from 'lucide-react'

export default function ResultSummary({ result }) {
  return (
    <>
      <div className="answer-box"><MessageSquareText size={19} /><div><strong>Answer</strong><p>{result.answer}</p></div></div>
      <div className="metrics">
        <div><Rows3 size={17} /><span>Rows</span><strong>{result.total_rows}</strong></div>
        <div><Columns3 size={17} /><span>Columns</span><strong>{result.columns.length}</strong></div>
        <div><Timer size={17} /><span>Execution time</span><strong>{result.execution_time}s</strong></div>
      </div>
      {result.was_fixed && <p className="fixed-note">Gemini corrected the query once before it ran.</p>}
    </>
  )
}

