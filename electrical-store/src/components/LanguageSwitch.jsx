import { useTranslation } from '../lib/i18n.jsx';

export default function LanguageSwitch({ className = '', style = {} }) {
  const { lang, setLang } = useTranslation();

  return (
    <div
      className={`vc-lang-switch${className ? ` ${className}` : ''}`}
      role="group"
      aria-label={lang === 'en' ? 'Language selector' : 'Chọn ngôn ngữ'}
      style={style}
    >
      <button
        type="button"
        className={`vc-lang-btn${lang === 'vi' ? ' active' : ''}`}
        aria-pressed={lang === 'vi'}
        onClick={() => setLang('vi')}
        title="Tiếng Việt"
      >
        VI
      </button>
      <button
        type="button"
        className={`vc-lang-btn${lang === 'en' ? ' active' : ''}`}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
        title="English"
      >
        EN
      </button>
    </div>
  );
}
