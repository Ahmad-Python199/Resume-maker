/**
 * Button component with multiple variants and loading state.
 * Variants: primary | secondary | accent | danger | ghost
 * Sizes: default | lg | sm | icon
 */
export default function Button({
  children,
  variant = 'primary',
  size = '',
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  id,
  className = '',
  style,
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size ? `btn-${size}` : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      id={id}
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      style={style}
    >
      {loading && <span className="spinner" />}
      {children}
    </button>
  );
}
