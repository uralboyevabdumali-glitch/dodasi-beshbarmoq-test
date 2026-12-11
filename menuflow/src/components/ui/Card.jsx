export default function Card({ children, className = '', padding = 'p-5' }) {
  return (
    <div
      className={`bg-white rounded-xl border border-gray-200/80 shadow-card ${padding} ${className}`}
    >
      {children}
    </div>
  );
}
