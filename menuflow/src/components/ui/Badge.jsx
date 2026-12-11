const COLORS = {
  gray: 'bg-gray-100 text-gray-700 border-gray-200/60',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/60',
  blue: 'bg-blue-50 text-blue-700 border-blue-200/60',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
  red: 'bg-red-50 text-red-700 border-red-200/60',
};

export default function Badge({ children, color = 'gray', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${COLORS[color] || COLORS.gray} ${className}`}
    >
      {children}
    </span>
  );
}
