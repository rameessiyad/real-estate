/** Page transition in CSS, so server-rendered content is visible before JavaScript runs. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-[page-in_0.25s_ease-out]">{children}</div>;
}
