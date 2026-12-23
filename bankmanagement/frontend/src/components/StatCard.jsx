export default function StatCard({ title, value, caption, icon: Icon, tone = "blue" }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon-${tone}`}><Icon size={21} strokeWidth={2} /></div>
      <div className="stat-copy">
        <p>{title}</p>
        <strong>{value}</strong>
        <span className="stat-caption">{caption}</span>
      </div>
    </article>
  );
}
