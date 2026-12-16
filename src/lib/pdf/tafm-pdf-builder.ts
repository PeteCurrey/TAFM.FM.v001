import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface TafmPdfMetric {
  label: string;
  value: string;
}

export interface TafmPdfSection {
  heading: string;
  rows: string[];
}

export interface TafmPdfPayload {
  toolTitle: string;
  siteName?: string;
  preparedFor?: string;
  summaryMetrics: TafmPdfMetric[];
  sections: TafmPdfSection[];
}

const NAVY = rgb(11 / 255, 19 / 255, 43 / 255);
const CHARCOAL = rgb(28 / 255, 37 / 255, 65 / 255);
const ORANGE = rgb(1, 122 / 255, 0);
const SLATE = rgb(70 / 255, 80 / 255, 102 / 255);
const LIGHT_BG = rgb(245 / 255, 244 / 255, 240 / 255);
const WHITE = rgb(1, 1, 1);
const LINE = rgb(215 / 255, 220 / 255, 228 / 255);

function wrapText(text: string, maxChars: number): string[] {
  const clean = text.replace(/[^\x20-\x7E£]/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function buildTafmPdf(payload: TafmPdfPayload): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  const docRef = `TAFM-${Date.now().toString().slice(-6)}`;
  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight;

  const drawHeader = (p: typeof page, isFirst: boolean) => {
    const headerH = isFirst ? 86 : 54;
    p.drawRectangle({
      x: 0,
      y: pageHeight - headerH,
      width: pageWidth,
      height: headerH,
      color: NAVY,
    });
    p.drawRectangle({
      x: 0,
      y: pageHeight - headerH - 3,
      width: pageWidth,
      height: 3,
      color: ORANGE,
    });

    // TAFM Wordmark
    p.drawText('T', { x: margin, y: pageHeight - 36, size: 22, font: fontBold, color: WHITE });
    p.drawText('A', { x: margin + 15, y: pageHeight - 36, size: 22, font: fontBold, color: ORANGE });
    p.drawText('FM', { x: margin + 32, y: pageHeight - 36, size: 22, font: fontBold, color: WHITE });

    if (isFirst) {
      p.drawText('TOTAL ASSURED FACILITIES MANAGEMENT', {
        x: margin,
        y: pageHeight - 52,
        size: 7.5,
        font: fontRegular,
        color: rgb(203 / 255, 210 / 255, 222 / 255),
      });
      p.drawText(`Ref: ${docRef}  |  Issued: ${dateStr}`, {
        x: pageWidth - margin - 175,
        y: pageHeight - 36,
        size: 8.5,
        font: fontRegular,
        color: rgb(203 / 255, 210 / 255, 222 / 255),
      });
      p.drawText('UK Nationwide Operations', {
        x: pageWidth - margin - 175,
        y: pageHeight - 50,
        size: 8.5,
        font: fontRegular,
        color: ORANGE,
      });
    } else {
      p.drawText(`${payload.toolTitle}  |  ${docRef}`, {
        x: pageWidth - margin - 210,
        y: pageHeight - 32,
        size: 8.5,
        font: fontRegular,
        color: rgb(203 / 255, 210 / 255, 222 / 255),
      });
    }

    return pageHeight - headerH - 28;
  };

  const drawFooter = (p: typeof page, pageNum: number) => {
    p.drawLine({
      start: { x: margin, y: 38 },
      end: { x: pageWidth - margin, y: 38 },
      thickness: 0.75,
      color: LINE,
    });
    p.drawText(
      `TAFM (Total Assured Facilities Management)  |  020 4617 0228  |  enquiries@tafm.co.uk`,
      { x: margin, y: 24, size: 7.5, font: fontRegular, color: SLATE }
    );
    p.drawText(`Page ${pageNum}`, {
      x: pageWidth - margin - 36,
      y: 24,
      size: 7.5,
      font: fontRegular,
      color: SLATE,
    });
  };

  let pageNumber = 1;
  y = drawHeader(page, true);
  drawFooter(page, pageNumber);

  // Title Block
  page.drawText(payload.toolTitle.toUpperCase(), {
    x: margin,
    y,
    size: 16,
    font: fontBold,
    color: NAVY,
  });
  y -= 18;

  const metaLine = [
    payload.siteName ? `Site / Scope: ${payload.siteName}` : null,
    payload.preparedFor ? `Prepared for: ${payload.preparedFor}` : null,
  ]
    .filter(Boolean)
    .join('   |   ');

  if (metaLine) {
    page.drawText(metaLine, { x: margin, y, size: 9.5, font: fontRegular, color: SLATE });
    y -= 20;
  } else {
    y -= 8;
  }

  // Summary Metrics Strip
  if (payload.summaryMetrics.length > 0) {
    const cols = Math.min(3, payload.summaryMetrics.length);
    const boxW = (contentWidth - (cols - 1) * 10) / cols;
    const boxH = 48;
    payload.summaryMetrics.slice(0, 3).forEach((m, idx) => {
      const bx = margin + idx * (boxW + 10);
      page.drawRectangle({
        x: bx,
        y: y - boxH,
        width: boxW,
        height: boxH,
        color: LIGHT_BG,
        borderColor: LINE,
        borderWidth: 0.75,
      });
      page.drawRectangle({
        x: bx,
        y: y - boxH,
        width: 3,
        height: boxH,
        color: ORANGE,
      });
      page.drawText(m.label.toUpperCase().slice(0, 28), {
        x: bx + 10,
        y: y - 16,
        size: 7.5,
        font: fontBold,
        color: SLATE,
      });
      page.drawText(m.value.slice(0, 26), {
        x: bx + 10,
        y: y - 35,
        size: 12,
        font: fontBold,
        color: NAVY,
      });
    });
    y -= boxH + 22;
  }

  // Content Sections
  for (const sec of payload.sections) {
    if (y < 110) {
      page = doc.addPage([pageWidth, pageHeight]);
      pageNumber += 1;
      y = drawHeader(page, false);
      drawFooter(page, pageNumber);
    }

    page.drawRectangle({
      x: margin,
      y: y - 20,
      width: contentWidth,
      height: 22,
      color: CHARCOAL,
    });
    page.drawText(sec.heading.slice(0, 75), {
      x: margin + 10,
      y: y - 13,
      size: 10,
      font: fontBold,
      color: WHITE,
    });
    y -= 32;

    for (const row of sec.rows) {
      const wrapped = wrapText(row, 86);
      for (let i = 0; i < wrapped.length; i++) {
        if (y < 62) {
          page = doc.addPage([pageWidth, pageHeight]);
          pageNumber += 1;
          y = drawHeader(page, false);
          drawFooter(page, pageNumber);
        }
        const prefix = i === 0 ? '•  ' : '   ';
        page.drawText(prefix + wrapped[i], {
          x: margin + 6,
          y,
          size: 9.2,
          font: fontRegular,
          color: NAVY,
        });
        y -= 14;
      }
      y -= 3;
    }
    y -= 10;
  }

  return doc.save();
}
