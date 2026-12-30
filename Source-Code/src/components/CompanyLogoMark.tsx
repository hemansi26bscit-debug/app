import type { Company } from '../types/job';

interface CompanyLogoMarkProps {
  company: Company;
  size?: 'md' | 'lg' | 'xl';
}

export function CompanyLogoMark({ company, size = 'lg' }: CompanyLogoMarkProps) {
  const iconSize = size === 'xl' ? 36 : size === 'lg' ? 26 : 20;

  const renderGlyph = () => {
    switch (company.id) {
      case 'meridian-cloud':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6.5 18h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.3 8.8 3.6 3.6 0 0 0 6.5 18Z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M9.5 13.5 12 11l2.5 2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'northstar-fin':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 2.5 14.9 9.1 21.5 12l-6.6 2.9L12 21.5l-2.9-6.6L2.5 12l6.6-2.9L12 2.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
          </svg>
        );
      case 'cobalt-health':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="5" stroke="currentColor" strokeWidth="2" />
            <path d="M12 8v8M8 12h8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          </svg>
        );
      case 'vertex-labs':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4.5 6.5 12 18.5l7.5-12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8 6.5 12 13l4-6.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'bluebridge':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 16c3-6 15-6 18 0" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M6 16v3M18 16v3M12 11.5V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'aurora-analytics':
        return (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 17 9 11l4 4 7-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="7" r="2" fill="currentColor" />
          </svg>
        );
      default:
        return <span>{company.initials}</span>;
    }
  };

  return (
    <div
      className={`company-logo-mark ${size}`}
      style={{
        background: company.accentBg,
        color: company.accentColor,
      }}
      aria-label={`${company.name} logo`}
    >
      {renderGlyph()}
    </div>
  );
}
