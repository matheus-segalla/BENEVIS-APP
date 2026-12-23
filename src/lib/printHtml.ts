import { toast } from "sonner";

type PrintHtmlOptions = {
  title: string;
  styles: string;
  bodyHtml: string;
};

/**
 * Imprime HTML via iframe oculto (não é bloqueado por bloqueadores de popup no Safari/Chrome Mobile
 * e não depende de <script> inline, mantendo compatibilidade com CSP).
 */
export function printHtmlDocument({ title, styles, bodyHtml }: PrintHtmlOptions): boolean {
  try {
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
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

    setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch (err) {
        console.error("Erro ao acionar impressão:", err);
        toast.error("Não foi possível abrir o diálogo de impressão.");
      } finally {
        // Fallback cleanup caso afterprint não dispare (comum em Safari iOS)
        setTimeout(cleanup, 60_000);
      }
    }, 250);

    return true;
  } catch (error) {
    console.error("Erro ao preparar documento de impressão:", error);
    toast.error("Erro ao preparar a impressão.");
    return false;
  }
}
