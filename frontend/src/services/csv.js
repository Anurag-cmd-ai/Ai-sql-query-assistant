export function csvText(result) {
  const escape = value => '"' + String(value ?? '').replaceAll('"', '""') + '"'
  const lines = [
    result.columns.map(escape).join(','),
    ...result.data.map(row => result.columns.map(column => escape(row[column])).join(',')),
  ]
  return lines.join('\r\n')
}

export function downloadCsv(result) {
  const url = URL.createObjectURL(new Blob([csvText(result)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'query-results.csv'
  link.click()
  URL.revokeObjectURL(url)
}
