'use strict';

const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType
} = require('docx');

const { HOLIDAY, DOC_BASE_NAME } = require('../data/holiday');
const { ENDPOINT_DOCS } = require('../data/endpoint-docs');

const ACCENT = '0B6E4F';
const MUTED = '5A6B62';

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    heading: level,
    spacing: { before: 260, after: 120 },
    children: [new TextRun({ text, color: ACCENT })]
  });
}

function body(text) {
  return new Paragraph({
    spacing: { after: 140 },
    children: [new TextRun({ text, size: 22 })]
  });
}

function bullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, size: 22 })]
  });
}

function cell(text, { width, bold = false, color } = {}) {
  return new TableCell({
    width: width ? { size: width, type: WidthType.PERCENTAGE } : undefined,
    children: [
      new Paragraph({
        children: [new TextRun({ text, size: 20, bold, color })]
      })
    ]
  });
}

function factsTable() {
  const rows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell('Key', { width: 34, bold: true }),
        cell('Details', { width: 66, bold: true })
      ]
    })
  ];

  for (const fact of HOLIDAY.keyFacts) {
    rows.push(new TableRow({ children: [cell(fact.label, { width: 34 }), cell(fact.value, { width: 66 })] }));
  }

  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows });
}

function fileBaseName(variant) {
  return variant ? `${DOC_BASE_NAME}-${variant.id}` : DOC_BASE_NAME;
}

/** Build one Christmas holiday DOCX and return it as a Buffer. */
async function buildHolidayDocx(variant) {
  const title = variant
    ? `Christmas Day ${HOLIDAY.year} - ${variant.audience}`
    : `Christmas Day ${HOLIDAY.year} - Holiday Information`;

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: `Christmas Day ${HOLIDAY.year}`, bold: true, size: 48, color: ACCENT })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: HOLIDAY.localName, size: 24, color: MUTED })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `${HOLIDAY.weekday}, 25 December ${HOLIDAY.year}`,
          size: 24,
          italics: true,
          color: MUTED
        })
      ]
    }),

    body(HOLIDAY.summary),

    ...(variant
      ? [
          heading(`${variant.audience} copy`),
          body(variant.notice)
        ]
      : []),

    heading('Key facts'),
    factsTable(),

    heading('Origin'),
    body(HOLIDAY.origin),

    heading('Symbols of the season'),
    ...HOLIDAY.symbols.map(bullet),

    heading('Common traditions'),
    ...HOLIDAY.traditions.map(bullet),

    heading('Office notice'),
    ...HOLIDAY.officeNotice.map(bullet),

    heading('Season greetings'),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [new TextRun({ text: HOLIDAY.greetings[0], bold: true, size: 28, color: ACCENT })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: HOLIDAY.greetings[1], size: 22, italics: true, color: MUTED })]
    })
  ];

  const doc = new Document({
    creator: 'Christmas Holiday Portal',
    title,
    description: variant ? variant.notice : HOLIDAY.summary,
    sections: [
      {
        properties: {},
        children
      }
    ]
  });

  return Packer.toBuffer(doc);
}

/** Accompanying plain-text note that ships inside the ZIP archive. */
function buildReadme(variant, generatedAt = new Date()) {
  const base = fileBaseName(variant);
  const headingText = variant
    ? `Christmas Day ${HOLIDAY.year} - ${variant.audience}`
    : `Christmas Day ${HOLIDAY.year} - Holiday Information`;

  return [
    headingText,
    '='.repeat(headingText.length),
    '',
    variant ? variant.notice : HOLIDAY.summary,
    '',
    'Archive contents:',
    `  - ${base}.docx   The holiday information document`,
    '  - README.txt     This note',
    '',
    `Generated: ${generatedAt.toISOString()}`,
    ''
  ].join('\n');
}

module.exports = { buildHolidayDocx, buildReadme, fileBaseName, ENDPOINT_DOCS };
