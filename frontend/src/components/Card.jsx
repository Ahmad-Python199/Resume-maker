/**
 * Generic Card component.
 * Supports: default, glass variants; optional hover, onClick.
 */
export default function Card({ children, className = '', glass = false, onClick, style }) {
  const baseClass = glass ? 'card-glass' : 'card';
  return (
    <div
      className={`${baseClass} ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : undefined, ...style }}
    >
      {children}
    </div>
  );
}
