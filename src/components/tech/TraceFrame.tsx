export function TraceFrame({ still = false }: { still?: boolean }) {
  return <svg className={`tech-trace${still ? " still" : ""}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <rect x="1" y="1" width="98" height="98" rx="1" vectorEffect="non-scaling-stroke" />
    <rect x="1" y="1" width="98" height="98" rx="1" pathLength="100" vectorEffect="non-scaling-stroke" />
  </svg>;
}

export function CircuitRail({ active = false }: { active?: boolean }) {
  return <svg className={`tech-rail${active ? " active" : ""}`} viewBox="0 0 280 16" preserveAspectRatio="none" aria-hidden="true">
    <path d="M4 13H77L87 3H199L209 13H276" vectorEffect="non-scaling-stroke" />
    <path d="M4 13H77L87 3H199L209 13H276" pathLength="100" vectorEffect="non-scaling-stroke" />
    <circle cx="4" cy="13" r="2" /><circle cx="276" cy="13" r="2" />
  </svg>;
}
