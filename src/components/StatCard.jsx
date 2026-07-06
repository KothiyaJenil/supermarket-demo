export default function StatCard({ label, value, hint, icon: Icon, tone = 'default' }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__content">
        <span className="stat-card__label">{label}</span>
        <strong className="stat-card__value">{value}</strong>
        {hint && <span className="stat-card__hint">{hint}</span>}
      </div>
      {Icon && (
        <div className="stat-card__icon">
          <Icon size={22} />
        </div>
      )}
    </div>
  )
}
