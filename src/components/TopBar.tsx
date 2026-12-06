import { Download, Moon, PanelRight, Search, Sun, X } from 'lucide-react';
import { UI_STRINGS } from '../i18n/ui';
import type { Gender, Language } from '../types/anatomy';

interface TopBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  gender: Gender;
  onGenderChange: (gender: Gender) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  canInstall: boolean;
  onInstall: () => void;
  mobilePanelOpen: boolean;
  onToggleMobilePanel: () => void;
}

export function TopBar({
  language,
  onLanguageChange,
  gender,
  onGenderChange,
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  canInstall,
  onInstall,
  mobilePanelOpen,
  onToggleMobilePanel,
}: TopBarProps) {
  const t = UI_STRINGS[language];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="brand" aria-label="Humanitor">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <circle cx="12" cy="5.5" r="2.4" fill="currentColor" />
              <path
                d="M12 9.2v6.6M8.2 10.6c1.2-.8 2.5-1.1 3.8-1.1s2.6.3 3.8 1.1M9.5 20.5l2.5-5 2.5 5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-name">Humanitor</span>
        </div>

        {/* Gender Segmented Control */}
        <div className="gender-switch" role="radiogroup" aria-label={t.modelGenderAria}>
          <button
            type="button"
            role="radio"
            aria-checked={gender === 'male'}
            className={`gender-btn ${gender === 'male' ? 'is-active' : ''}`}
            onClick={() => onGenderChange('male')}
          >
            {t.male}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={gender === 'female'}
            className={`gender-btn ${gender === 'female' ? 'is-active' : ''}`}
            onClick={() => onGenderChange('female')}
          >
            {t.female}
          </button>
        </div>
      </div>

      <div className="topbar-right">
        <div className="search-wrap">
          <Search className="search-icon" size={15} aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchAria}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label={t.clearSearch}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Language Segmented Control (EN / ID) */}
        <div className="lang-switch" role="radiogroup" aria-label={t.languageAria}>
          <button
            type="button"
            role="radio"
            aria-checked={language === 'en'}
            className={`lang-btn ${language === 'en' ? 'is-active' : ''}`}
            onClick={() => onLanguageChange('en')}
          >
            EN
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={language === 'id'}
            className={`lang-btn ${language === 'id' ? 'is-active' : ''}`}
            onClick={() => onLanguageChange('id')}
          >
            ID
          </button>
        </div>

        {canInstall && (
          <button
            type="button"
            className="icon-pill install-pill"
            onClick={onInstall}
            title={t.installTitle}
          >
            <Download size={14} />
            <span>{t.install}</span>
          </button>
        )}

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? t.switchToDark : t.switchToLight}
          title={theme === 'light' ? t.darkMode : t.lightMode}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <button
          type="button"
          className={`icon-btn mobile-panel-toggle ${mobilePanelOpen ? 'is-active' : ''}`}
          onClick={onToggleMobilePanel}
          aria-label={mobilePanelOpen ? t.hidePanel : t.showPanel}
        >
          <PanelRight size={16} />
        </button>
      </div>
    </header>
  );
}
