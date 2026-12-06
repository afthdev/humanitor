import { Download, Moon, PanelRight, Search, Sun, X } from 'lucide-react';
import type { Gender } from '../types/anatomy';

interface TopBarProps {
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
        <div className="gender-switch" role="radiogroup" aria-label="Model gender">
          <button
            type="button"
            role="radio"
            aria-checked={gender === 'male'}
            className={`gender-btn ${gender === 'male' ? 'is-active' : ''}`}
            onClick={() => onGenderChange('male')}
          >
            Male
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={gender === 'female'}
            className={`gender-btn ${gender === 'female' ? 'is-active' : ''}`}
            onClick={() => onGenderChange('female')}
          >
            Female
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
            placeholder="Search organs, bones, symptoms..."
            aria-label="Search anatomy and symptoms"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {canInstall && (
          <button
            type="button"
            className="icon-pill install-pill"
            onClick={onInstall}
            title="Install Humanitor PWA"
          >
            <Download size={14} />
            <span>Install</span>
          </button>
        )}

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <button
          type="button"
          className={`icon-btn mobile-panel-toggle ${mobilePanelOpen ? 'is-active' : ''}`}
          onClick={onToggleMobilePanel}
          aria-label={mobilePanelOpen ? 'Hide anatomy panel' : 'Show anatomy panel'}
        >
          <PanelRight size={16} />
        </button>
      </div>
    </header>
  );
}
