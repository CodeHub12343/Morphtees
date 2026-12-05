/**
 * Every route arrives with a short fade. A template remounts on navigation
 * where a layout does not, so the animation replays on each page.
 *
 * Opacity only, deliberately: a transform or filter here would become the
 * containing block for the fixed menu overlay and nail it to the page.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
