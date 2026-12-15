import Card from './Card'

function SummaryMetric({ icon, label, value, tone }) {
  void icon

  return (
    <Card as="article" className={`summary-card ${tone}`}>
      <span className="summary-card-label">{label}</span>
      <strong>{value}</strong>
    </Card>
  )
}

export default SummaryMetric
export { SummaryMetric as MetricCard }