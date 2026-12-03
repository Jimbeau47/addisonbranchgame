import { jsPDF } from "jspdf";
import {
  MANUAL_TITLE,
  MANUAL_SUBTITLE,
  MANUAL_RAILROAD,
  MANUAL_RELEASE,
  MANUAL_REVISED,
  MANUAL_APP_URL,
  MANUAL_PREFACE,
  MANUAL_PARTS
} from "@/data/manual";

// A printable instruction book, built from the same content the manual page
// reads. Letter paper, serif type, a section to a page, a ruled contents sheet
// and a release number on the cover and in every footer.
const W = 612;
const H = 792;
const ML = 62;
const MR = 62;
const MT = 78;
const MB = 68;
const CW = W - ML - MR;

const INK = [32, 28, 24];
const NAVY = [26, 61, 92];
const BRASS = [150, 130, 92];
const MUTED = [118, 108, 94];
const PAPER = [247, 243, 232];
const TINT = [238, 232, 214];
const RULE = [198, 186, 160];

const BODY = 10.5;
const LH = 15;

export function build(knownPages, images = {}) {
  const doc = new jsPDF({ unit: "pt", format: "letter", compress: true });
  const pages = {};
  let y = MT;

  const paint = (rgb) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const resetAlpha = () => {};

  const pageBottom = () => H - MB;

  const newPage = () => {
    doc.addPage();
    y = MT;
  };

  const space = (h) => {
    if (y + h > pageBottom()) newPage();
  };

  const para = (text, opts = {}) => {
    const { size = BODY, style = "normal", color = INK, indent = 0, lineHeight = LH, family = "times" } = opts;
    doc.setFont(family, style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, CW - indent);
    lines.forEach((line) => {
      space(lineHeight);
      doc.text(line, ML + indent, y);
      y += lineHeight;
    });
  };

  const heading = (text, { size = 18, color = NAVY, gapBefore = 0, gapAfter = 10 } = {}) => {
    doc.setFont("times", "bold");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, CW);
    y += gapBefore;
    lines.forEach((line) => {
      space(size + 6);
      doc.text(line, ML, y + size * 0.78);
      y += size * 1.16;
    });
    y += gapAfter;
  };

  const eyebrow = (text, gapBefore = 0) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(BRASS[0], BRASS[1], BRASS[2]);
    doc.setCharSpace ? doc.setCharSpace(1.2) : null;
    y += gapBefore;
    space(14);
    doc.text(String(text).toUpperCase(), ML, y + 8);
    y += 15;
    doc.setCharSpace ? doc.setCharSpace(0) : null;
  };

  const rule = (gapBefore = 0, color = RULE, gapAfter = 0) => {
    y += gapBefore;
    space(1);
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.6);
    doc.line(ML, y, W - MR, y);
    y += 1 + gapAfter;
  };

  const bullets = (items, ordered) => {
    items.forEach((item, i) => {
      doc.setFont("times", "normal");
      doc.setFontSize(BODY);
      doc.setTextColor(BRASS[0], BRASS[1], BRASS[2]);
      const marker = ordered ? `${i + 1}.` : "\u2022";
      const lines = doc.splitTextToSize(item, CW - 22);
      const first = y;
      lines.forEach((line, n) => {
        space(LH);
        if (n === 0) doc.text(marker, ML, y);
        doc.setFont("times", "normal");
        doc.setTextColor(INK[0], INK[1], INK[2]);
        doc.text(line, ML + 22, y);
        y += LH;
      });
      if (y === first) y += LH;
      y += 3;
    });
    y += 4;
  };

  const table = (block) => {
    const cols = block.head.length;
    const first = cols >= 4 ? 0.16 : cols === 3 ? 0.26 : 0.36;
    const widths =
      cols === 1
        ? [CW]
        : [CW * first, ...Array(cols - 1).fill((CW * (1 - first)) / (cols - 1))];
    const pad = 5;
    const lh = 12.5;

    const measure = (row, style) => {
      doc.setFont("times", style);
      doc.setFontSize(style === "bold" ? 8.5 : 9.5);
      return row.map((cell, j) => doc.splitTextToSize(String(cell), widths[j] - pad * 2));
    };

    const drawRow = (cells, style, fill) => {
      const lines = measure(cells, style);
      const rowH = Math.max(...lines.map((l) => l.length)) * lh + pad * 2;
      space(rowH + 2);
      if (fill) {
        paint(fill);
        doc.rect(ML, y, CW, rowH, "F");
        resetAlpha();
      }
      let x = ML;
      lines.forEach((cellLines, j) => {
        doc.setFont("times", style);
        doc.setFontSize(style === "bold" ? 8.5 : 9.5);
        doc.setTextColor(...(style === "bold" ? NAVY : INK));
        cellLines.forEach((line, n) => {
          doc.text(line, x + pad, y + pad + lh * (n + 0.85));
        });
        x += widths[j];
      });
      y += rowH;
      doc.setDrawColor(RULE[0], RULE[1], RULE[2]);
      doc.setLineWidth(0.5);
      doc.line(ML, y, W - MR, y);
    };

    y += 4;
    space(20);
    doc.setDrawColor(BRASS[0], BRASS[1], BRASS[2]);
    doc.setLineWidth(0.9);
    doc.line(ML, y, W - MR, y);
    drawRow(block.head, "bold", TINT);
    block.rows.forEach((row) => drawRow(row, "normal", null));
    y += 12;
  };

  const note = (text) => {
    doc.setFont("times", "italic");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(text, CW - 28);
    const boxH = lines.length * 13.5 + 18;
    space(boxH + 10);
    paint(TINT);
    doc.rect(ML, y, CW, boxH, "F");
    resetAlpha();
    doc.setFillColor(BRASS[0], BRASS[1], BRASS[2]);
    doc.rect(ML, y, 2.5, boxH, "F");
    let ty = y + 12;
    doc.setTextColor(74, 63, 51);
    lines.forEach((line) => {
      doc.text(line, ML + 14, ty);
      ty += 13.5;
    });
    y += boxH + 14;
  };

  // A plate from the manual's own media, set whole with its caption beneath it.
  // Where the picture could not be read into the document, the caption alone is
  // printed, so the section still reads as it does on the page.
  const figure = (block) => {
    const data = images[block.src];
    const capLines = block.caption ? doc.splitTextToSize(block.caption, CW - 20) : [];
    const capH = capLines.length ? capLines.length * 12.5 + 8 : 0;
    if (!data) {
      note(block.caption || "");
      return;
    }
    const props = doc.getImageProperties(data);
    let w = CW;
    let h = (props.height / props.width) * w;
    const maxH = pageBottom() - MT - 80;
    if (h > maxH) {
      h = maxH;
      w = (props.width / props.height) * h;
    }
    space(h + capH + 14);
    const x = ML + (CW - w) / 2;
    doc.addImage(data, "JPEG", x, y, w, h);
    doc.setDrawColor(RULE[0], RULE[1], RULE[2]);
    doc.setLineWidth(0.6);
    doc.rect(x, y, w, h);
    y += h + 8;
    if (capLines.length) {
      doc.setFont("times", "italic");
      doc.setFontSize(9);
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      capLines.forEach((line) => {
        doc.text(line, ML + 10, y + 4);
        y += 12.5;
      });
    }
    y += 8;
  };

  // ---------------------------------------------------------------- cover
  paint(PAPER);
  doc.rect(0, 0, W, H, "F");
  resetAlpha();
  doc.setFillColor(BRASS[0], BRASS[1], BRASS[2]);
  doc.rect(0, 0, W, 10, "F");
  doc.rect(0, H - 10, W, 10, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.setCharSpace ? doc.setCharSpace(1.6) : null;
  doc.text(MANUAL_RAILROAD.toUpperCase(), ML, 120);
  doc.setCharSpace ? doc.setCharSpace(0) : null;

  doc.setDrawColor(BRASS[0], BRASS[1], BRASS[2]);
  doc.setLineWidth(1.2);
  doc.line(ML, 136, W - MR, 136);

  doc.setFont("times", "bold");
  doc.setFontSize(42);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text(MANUAL_TITLE, ML, 228);

  doc.setFont("times", "italic");
  doc.setFontSize(23);
  doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
  doc.text(MANUAL_SUBTITLE, ML, 266);

  doc.setFont("times", "normal");
  doc.setFontSize(11);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("A combined handbook of the work and of the rules the branch runs by", ML, 292);

  // Release panel
  paint(TINT);
  doc.rect(ML, 336, 214, 66, "F");
  resetAlpha();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(BRASS[0], BRASS[1], BRASS[2]);
  doc.setCharSpace ? doc.setCharSpace(1.4) : null;
  doc.text("MANUAL RELEASE", ML + 16, 358);
  doc.setCharSpace ? doc.setCharSpace(0) : null;
  doc.setFont("times", "bold");
  doc.setFontSize(30);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text(MANUAL_RELEASE, ML + 16, 388);
  doc.setFont("times", "normal");
  doc.setFontSize(9);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text(`Revised ${MANUAL_REVISED}`, ML + 16, 398);

  doc.setFont("times", "normal");
  doc.setFontSize(10);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  const preface = doc.splitTextToSize(MANUAL_PREFACE, 246);
  let py = 348;
  preface.forEach((line) => {
    doc.text(line, ML + 238, py);
    py += 14.5;
  });

  doc.setDrawColor(RULE[0], RULE[1], RULE[2]);
  doc.setLineWidth(0.6);
  doc.line(ML, 700, W - MR, 700);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("PRINTED FROM THE SIMULATOR", ML, 718);
  doc.text(MANUAL_APP_URL.replace(/^https?:\/\//, ""), W - MR, 718, { align: "right" });

  // ---------------------------------------------------------------- contents
  newPage();
  eyebrow("Contents");
  rule(2, BRASS, 16);
  MANUAL_PARTS.forEach((part) => {
    space(60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(NAVY[0], NAVY[1], NAVY[2]);
    doc.setCharSpace ? doc.setCharSpace(1.1) : null;
    doc.text(`PART ${part.numeral} · ${part.title.toUpperCase()}`, ML, y + 8);
    doc.setCharSpace ? doc.setCharSpace(0) : null;
    y += 20;
    part.sections.forEach((section) => {
      doc.setFont("times", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(INK[0], INK[1], INK[2]);
      space(16);
      doc.text(section.title, ML + 10, y + 8);
      const number = knownPages && knownPages[section.id] ? String(knownPages[section.id]) : "";
      if (number) {
        doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
        doc.setFontSize(9.5);
        doc.text(number, W - MR, y + 8, { align: "right" });
      }
      y += 16;
    });
    y += 10;
  });

  // ---------------------------------------------------------------- body
  MANUAL_PARTS.forEach((part) => {
    part.sections.forEach((section, si) => {
      newPage();
      pages[section.id] = doc.getNumberOfPages();
      eyebrow(`Part ${part.numeral} · ${part.title}`, 0);
      rule(0, RULE, 12);
      heading(section.title, { size: 21, gapAfter: 12 });
      section.blocks.forEach((block) => {
        if (block.t === "p") {
          para(block.text);
          y += 6;
        } else if (block.t === "ul") {
          bullets(block.items, false);
        } else if (block.t === "ol") {
          bullets(block.items, true);
        } else if (block.t === "table") {
          table(block);
        } else if (block.t === "note") {
          note(block.text);
        } else if (block.t === "figure") {
          figure(block);
        }
      });
    });
  });

  // ---------------------------------------------------------------- footers
  const total = doc.getNumberOfPages();
  for (let i = 2; i <= total; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(RULE[0], RULE[1], RULE[2]);
    doc.setLineWidth(0.6);
    doc.line(ML, H - MB + 18, W - MR, H - MB + 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text(`The Addison Branch Operating Manual · Release ${MANUAL_RELEASE}`, ML, H - MB + 32);
    doc.text(`Page ${i} of ${total}`, W - MR, H - MB + 32, { align: "right" });
  }

  return { doc, pages };
}

// Build twice: the first pass learns which page each section starts on, so the
// contents sheet can print real page numbers, and the second pass prints them.
export default function downloadManualPdf(images = {}) {
  const first = build(null, images);
  const second = build(first.pages, images);
  second.doc.save(`addison-branch-manual-${MANUAL_RELEASE}.pdf`);
}