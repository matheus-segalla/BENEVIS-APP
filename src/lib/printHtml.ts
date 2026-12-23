import { toast } from "sonner";

type PrintHtmlOptions = {
  title: string;
  styles: string;
  bodyHtml: string;
};

export const BASE_PRINT_STYLES = `
  @page { size: auto; margin: 12mm; }
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
    color: #111827;
    background: #ffffff;
    margin: 0;
    padding: 0;
    font-size: 12px;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .content { width: 100%; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0; }
  th, td { border-bottom: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
  th { background: #f3f4f6; font-weight: 600; }
  .text-right { text-align: right; }
  .font-bold { font-weight: 700; }
  .print\\:hidden { display: none !important; }
  .financial-summary-compact {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    border-top: 2px solid #111827;
    padding-top: 8px;
    margin-top: 12px;
  }
`;

/**
 * Imprime HTML via iframe invisível (1x1px com opacity 0) compatível com Safari iOS
 * e Chrome Mobile — sem bloqueio de popups e preservando o gesto do usuário.
 */
export function printHtmlDocument({ title, styles, bodyHtml }: PrintHtmlOptions): boolean {
  try {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      document.body.removeChild(iframe);
      toast.error("Não foi possível preparar a impressão neste navegador.");
      return false;
    }

    doc.open();
    doc.write(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>${styles}</style>
</head>
<body>
  <div class="content">${bodyHtml}</div>
</body>
</html>`);
    doc.close();

    const cleanup = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    win.addEventListener("afterprint", cleanup, { once: true });

    requestAnimationFrame(() => {
      try {
        win.focus();
        win.print();
      } catch (err) {
        console.error("Erro ao acionar impressão:", err);
        toast.error("Não foi possível abrir o diálogo de impressão.");
      } finally {
        setTimeout(cleanup, 60_000);
      }
    });

    return true;
  } catch (error) {
    console.error("Erro ao preparar documento de impressão:", error);
    toast.error("Erro ao preparar a impressão.");
    return false;
  }
}
