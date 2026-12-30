import { setLanguage, useLanguage } from '../hooks/useLanguage'
import { useTheme } from '../hooks/useTheme'
import { LANGUAGES } from '../i18n'

export function Preferences() {
  const { language, text } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const themeLabel = theme === 'dark' ? text.toLight : text.toDark

  return (
    <div className="preferences">
      <div role="group" aria-label={text.language}>
        {LANGUAGES.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={code === language}
            onClick={() => setLanguage(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-label={themeLabel}
        title={themeLabel}
        onClick={(event) => toggleTheme(event.currentTarget)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          {theme === 'dark' ? (
            <>
              <circle cx="12" cy="12" r="4.5" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
          )}
        </svg>
      </button>
    </div>
  )
}
