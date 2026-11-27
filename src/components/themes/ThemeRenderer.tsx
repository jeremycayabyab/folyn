import type { CSSProperties } from 'react';
import { BentoTheme } from '@/components/themes/bento/BentoTheme';
import { MinimalTheme } from '@/components/themes/minimal/MinimalTheme';
import type { PortfolioViewModel } from '@/lib/portfolio/view-model';

interface ThemeRendererProps {
  portfolio: PortfolioViewModel;
}

/**
 * Pure presentation boundary: injects `--portfolio-accent` and renders
 * the selected theme solely from `PortfolioViewModel`.
 */
export function ThemeRenderer({ portfolio }: ThemeRendererProps) {
  const style = {
    '--portfolio-accent': portfolio.accentColor,
  } as CSSProperties;

  return (
    <div style={style} data-theme={portfolio.themeKey}>
      {portfolio.themeKey === 'bento' ? (
        <BentoTheme portfolio={portfolio} />
      ) : (
        <MinimalTheme portfolio={portfolio} />
      )}
    </div>
  );
}
