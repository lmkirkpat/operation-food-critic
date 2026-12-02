export interface StatStripItem {
  value: string | number;
  label: string;
}

export default function StatStrip({
  items,
}: {
  items: StatStripItem[];
}) {
  return (
    <div className="stat-strip">
      {items.map((item) => (
        <div key={item.label}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
