import { FiArrowDown, FiArrowUp } from 'react-icons/fi'

const getRange = (parameter, gender) => {
  const male = gender === 'L'
  const min = male ? parameter.min_pria : parameter.min_wanita
  const max = male ? parameter.max_pria : parameter.max_wanita

  if (min != null || max != null) {
    return `${min ?? '-'} – ${max ?? '-'}`
  }

  return parameter.nilai_rujukan || '-'
}

const getFlag = (parameter, value, gender) => {
  if (value === '' || value == null) return 'empty'
  const numericValue = Number(value)
  if (Number.isNaN(numericValue)) return 'empty'

  const male = gender === 'L'
  const min = male ? parameter.min_pria : parameter.min_wanita
  const max = male ? parameter.max_pria : parameter.max_wanita

  if (min == null || max == null) return 'normal'
  if (numericValue > max) return 'high'
  if (numericValue < min) return 'low'
  return 'normal'
}

function ResultTable({ parameters = [], values = {}, gender = 'L', readOnly = false, onValueChange, onNoteChange }) {
  return (
    <div className="table-scroll lab-result-scroll">
      <table className="data-table compact-table lab-result-table">
        <thead>
          <tr>
            <th>Parameter</th>
            <th>Hasil</th>
            <th>Satuan</th>
            <th>Nilai rujukan</th>
            <th>Flag</th>
            <th>Catatan</th>
          </tr>
        </thead>
        <tbody>
          {parameters.map((parameter) => {
            const entry = values[String(parameter.id)] || {}
            const rawValue = readOnly ? entry.nilai_hasil : entry.nilai_hasil
            const flag = getFlag(parameter, rawValue, gender)

            return (
              <tr key={parameter.id}>
                <td><strong>{parameter.nama_parameter}</strong></td>
                <td className={`lab-result-value ${flag === 'high' || flag === 'low' ? 'is-abnormal' : ''}`}>
                  {readOnly ? (
                    rawValue === '' || rawValue == null ? '—' : (
                      <span>{rawValue}{parameter.satuan ? ` ${parameter.satuan}` : ''}</span>
                    )
                  ) : (
                    <span className="lab-result-input-suffix">
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={rawValue ?? ''}
                        onChange={(event) => onValueChange?.(parameter.id, event.target.value)}
                        placeholder="—"
                        aria-label={`Hasil ${parameter.nama_parameter}`}
                      />
                      {parameter.satuan && <span>{parameter.satuan}</span>}
                    </span>
                  )}
                </td>
                <td>{parameter.satuan || '-'}</td>
                <td>{getRange(parameter, gender)}</td>
                <td>
                  {flag === 'high' && <span className="lab-result-flag is-high"><FiArrowUp /> H</span>}
                  {flag === 'low' && <span className="lab-result-flag is-low"><FiArrowDown /> L</span>}
                  {flag === 'normal' && <span className="lab-result-normal">Normal</span>}
                  {flag === 'empty' && <span className="lab-result-empty">—</span>}
                </td>
                <td>
                  {readOnly ? (entry.catatan || '-') : (
                    <input
                      className="lab-result-note"
                      value={entry.catatan || ''}
                      onChange={(event) => onNoteChange?.(parameter.id, event.target.value)}
                      placeholder="Opsional"
                      aria-label={`Catatan ${parameter.nama_parameter}`}
                    />
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default ResultTable
