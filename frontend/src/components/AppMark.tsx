/** The app's glyph, "r." from the brand's app-icon family (app-r): two ink bars on a
 *  16-unit grid and the square signal dot on the baseline. Colors come from the theme. */
export function AppMark() {
  return (
    <svg className="app-mark" viewBox="0 0 36 32" aria-hidden="true" focusable="false">
      <rect className="i" x="0" y="0" width="8" height="32" />
      <rect className="i" x="0" y="0" width="24" height="8" />
      <rect className="s" x="28" y="24" width="8" height="8" />
    </svg>
  )
}
