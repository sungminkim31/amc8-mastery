import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders prose containing inline `$...$` and display `$$...$$` LaTeX using KaTeX.
 * Escaped `\$` renders as a literal dollar sign.
 */
export function MathText({ text, className }: MathTextProps) {
  // Replace escaped \$ with a temporary placeholder so it doesn't trigger math mode
  const DOLLAR_TOKEN = '\uE000';
  const safeText = text.replace(/\\\$/g, DOLLAR_TOKEN);

  // Split by $$...$$ or $...$
  const parts = safeText.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('$$') && part.endsWith('$$')) {
          const expr = part.slice(2, -2).replaceAll(DOLLAR_TOKEN, '\\$');
          const html = katex.renderToString(expr, {
            displayMode: true,
            throwOnError: false,
          });
          return (
            <span
              key={idx}
              className="math-display"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (part.startsWith('$') && part.endsWith('$')) {
          const expr = part.slice(1, -1).replaceAll(DOLLAR_TOKEN, '\\$');
          const html = katex.renderToString(expr, {
            displayMode: false,
            throwOnError: false,
          });
          return (
            <span
              key={idx}
              className="math-inline"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <span key={idx}>{part.replaceAll(DOLLAR_TOKEN, '$')}</span>;
      })}
    </span>
  );
}
