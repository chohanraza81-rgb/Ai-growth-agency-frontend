/**
 * Button — premium gradient with shine sweep + optional ghost variant.
 */
import { motion } from 'framer-motion';

export default function Button({
  children,
  variant = 'primary',
  className = '',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  ...rest
}) {
  const base = variant === 'primary' ? 'btn-primary' : 'btn-ghost';
  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      whileHover={{ scale: disabled || loading ? 1 : 1.01 }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} inline-flex items-center justify-center gap-2 ${className}`}
      {...rest}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4 relative z-10" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
          <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
      )}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
