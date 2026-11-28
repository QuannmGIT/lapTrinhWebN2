import { useTranslation } from '../lib/i18n.jsx';

export default function Tabs({ active, onChange, categories }) {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const list = categories || [
    { key: 'all', label: isEn ? 'All' : 'Tất cả' },
    { key: 'iot', label: 'IoT & Wireless' },
    { key: 'robotics', label: 'Robotics' },
    { key: 'displays', label: 'Displays' },
    { key: 'tools', label: 'Tools' },
  ];

  return (
    <div className="vc-pills" role="tablist">
      {list.map((c) => {
        const isActive = active === c.key;
        return (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`vc-pill${isActive ? ' active' : ''}`}
            onClick={() => onChange(c.key)}
          >
            {c.label || c.name}
          </button>
        );
      })}
    </div>
  );
}
