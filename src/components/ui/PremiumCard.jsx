/**
 * PremiumCard — layered glassmorphism with optional accent glow.
 */
import { motion } from 'framer-motion';

export default function PremiumCard({
  children,
  className = '',
  hover = false,
  delay = 0,
  accent = null, // 'brand' | 'green' | 'purple' | null
  ...rest
}) {
  const accentGlow = {
    brand:  'before:bg-brand-500/10',
    green:  'before:bg-neon-green/10',
    purple: 'before:bg-neon-purple/10',
  }[accent] || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`
        glass p-6 relative overflow-hidden
        before:absolute before:-top-20 before:-right-20 before:w-40 before:h-40 before:rounded-full before:blur-3xl before:pointer-events-none
        ${accentGlow}
        ${hover ? 'glass-hover cursor-pointer' : ''}
        ${className}
      `}
      {...rest}
    >
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
