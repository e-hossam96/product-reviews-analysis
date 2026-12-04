const AUTHOR = 'Hossam Mostafa'
const SITE_URL = 'https://hossammostafa.ai'
const LINKEDIN_URL = 'https://www.linkedin.com/in/e-hossam96'

export function AppFooter() {
  return (
    <footer className="app-footer">
      <p>
        Built by <span>{AUTHOR}</span> ·{' '}
        <a className="url" href={SITE_URL}>
          hossammostafa.ai
        </a>{' '}
        ·{' '}
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${AUTHOR} on LinkedIn (opens in a new tab)`}
        >
          LinkedIn
        </a>
      </p>
      <div className="token-row" aria-hidden="true">
        <span />
        <span />
        <span />
        <span className="on" />
        <span />
        <span />
      </div>
    </footer>
  )
}
