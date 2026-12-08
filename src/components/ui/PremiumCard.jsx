/**
 * PremiumCard — glassmorphism container with optional hover lift + border glow.
 */
import { motion } from 'framer-motion';

export default function PremiumCard({
  children,
  className = '',
  hover = false,
  delay = 0,
  ...rest
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`
        glass p-6
        ${hover ? 'glass-hover cursor-pointer' : ''}
        ${className}
      `}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
