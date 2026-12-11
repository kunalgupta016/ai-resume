import { Printer } from 'lucide-react';

/**
 * PrintReportButton
 * Warm Editorial & Paper button that injects clean @media print rules
 * and triggers window.print() with an optional document title override.
 */
export default function PrintReportButton({
  label = 'Print Report',
  title,
  className = ''
}) {
  const handlePrint = () => {
    const previousTitle = document.title;
    if (title) {
      document.title = title;
    }

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };

    if (title) {
      window.addEventListener('afterprint', restoreTitle);
    }

    window.print();

    // Fallback restore for browsers that block or skip afterprint
    if (title) {
      setTimeout(restoreTitle, 1000);
    }
  };

  return (
    <>
      <style>{`
        @media print {
          @page {
            margin: 16mm;
          }
          body {
            background: #FFFFFF !important;
            color: #1C1917 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .card {
            box-shadow: none !important;
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>
      <button
        type="button"
        onClick={handlePrint}
        title={title || label}
        aria-label={title || label}
        className={`print:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#FAF9F6] dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-700 text-[#1C1917] dark:text-white hover:border-[#C2410C]/50 hover:text-[#C2410C] dark:hover:text-[#C2410C] hover:bg-[#FFF7ED]/60 dark:hover:bg-surface-800 transition-colors cursor-pointer ${className}`}
      >
        <Printer className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>
    </>
  );
}
