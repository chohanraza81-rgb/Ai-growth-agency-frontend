/**
 * Sidebar — collapsible left nav for desktop.
 * Optional; TopBar handles navigation on mobile. Kept for extensibility.
 */
export default function Sidebar({ children }) {
  return <aside className="hidden lg:block w-64 shrink-0">{children}</aside>;
}
