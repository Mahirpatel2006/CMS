import { toPng, toSvg } from 'html-to-image';
import jsPDF from 'jspdf';
import type { DiagramData } from './diagramParser';

function download(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function sanitizeFilename(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'diagram';
}

export async function exportAsPng(
  element: HTMLElement,
  title = 'diagram'
): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: '#09090f',
    pixelRatio: 2,
    style: { borderRadius: '0' },
  });
  download(dataUrl, `${sanitizeFilename(title)}.png`);
}

export async function exportAsSvg(
  element: HTMLElement,
  title = 'diagram'
): Promise<void> {
  const dataUrl = await toSvg(element, {
    backgroundColor: '#09090f',
    style: { borderRadius: '0' },
  });
  download(dataUrl, `${sanitizeFilename(title)}.svg`);
}

export async function exportAsPdf(
  element: HTMLElement,
  title = 'diagram'
): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: '#09090f',
    pixelRatio: 2,
  });

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
  });

  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height],
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, img.width, img.height);
  pdf.save(`${sanitizeFilename(title)}.pdf`);
}

export function exportAsJson(diagram: DiagramData, title = 'diagram'): void {
  const payload = {
    format: 'json',
    diagram,
    exported_at: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  download(url, `${sanitizeFilename(title)}.json`);
  URL.revokeObjectURL(url);
}
