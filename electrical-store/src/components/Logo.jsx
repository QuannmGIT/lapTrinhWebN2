import { Link } from 'react-router-dom';
import { useTranslation } from '../lib/i18n.jsx';

export default function Logo({ href = '/', size = 'md' }) {
  const { lang } = useTranslation();
  const boxSize = size === 'sm' ? 30 : 34;
  return (
    <Link
      className="vc-logo"
      to={href}
      aria-label={lang === 'en' ? 'WRECore Home' : 'WRECore Trang chủ'}
    >
      <span
        className="vc-logo-mark"
        style={{ width: `${boxSize}px`, height: `${boxSize}px` }}
        aria-hidden="true"
      >
        <svg
          width={size === 'sm' ? '16' : '18'}
          height={size === 'sm' ? '16' : '18'}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      </span>
      <span>
        WRE<span className="vc-logo-accent">Core</span>
      </span>
    </Link>
  );
}
