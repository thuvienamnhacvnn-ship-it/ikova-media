export default function TechLabel({ children, className = "" }: { children: string; className?: string }) {
  return <span className={`tech-label ${className}`}><span className="tech-label-text">{children}</span></span>;
}
