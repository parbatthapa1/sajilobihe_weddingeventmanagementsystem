export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white p-6 shadow-xs ${className}`}
    >
      {children}
    </div>
  );
}
