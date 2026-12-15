import { FiCheck } from 'react-icons/fi'

const STATUS_STEP = {
  menunggu: 1,
  proses: 1,
  menunggu_validasi: 2,
  revisi: 3,
  selesai: 4,
}

const steps = [
  { label: 'Order dibuat' },
  { label: 'Hasil diinput' },
  { label: 'Menunggu validasi' },
  { label: 'Valid / Revisi' },
  { label: 'Selesai' },
]

function StatusStepper({ status = 'menunggu', meta = {} }) {
  const normalized = status === 'selesai' ? 'selesai' : status
  const activeIndex = normalized === 'revisi' ? 3 : (STATUS_STEP[normalized] ?? 0)

  return (
    <ol className="lab-stepper" aria-label="Status pemeriksaan">
      {steps.map((step, index) => {
        const complete = index < activeIndex
        const active = index === activeIndex

        return (
          <li className={`lab-stepper-item ${complete ? 'is-complete' : ''} ${active ? 'is-active' : ''}`} key={step.label}>
            <span className="lab-stepper-marker" aria-hidden="true">
              {complete ? <FiCheck /> : index + 1}
            </span>
            <div>
              <strong>{step.label}</strong>
              {meta[index]?.text && <span>{meta[index].text}</span>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default StatusStepper
