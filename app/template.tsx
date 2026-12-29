// Skeleton handoff: each page's content rises in as its loading skeleton leaves.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="np-enter">{children}</div>
}
