/**
 * Structured multi-sheet OOXML (.xlsx) workbook generator for
 * Roles & Permissions policy exports. Produces native Excel styling,
 * exact column widths, wrapped cell heights, frozen headers, and
 * cross-module user permission matrices without external dependencies.
 */

const textEncoder = new TextEncoder();

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

const computeCrc32 = (bytes) => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const createZipArchive = (entries) => {
  const fileParts = [];
  const centralParts = [];
  let offset = 0;

  entries.forEach(({ name, content }) => {
    const nameBytes = textEncoder.encode(name);
    const dataBytes = typeof content === 'string' ? textEncoder.encode(content) : content;
    const crc = computeCrc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new ArrayBuffer(30);
    const lv = new DataView(localHeader);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true); // STORE method
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);

    const localBytes = new Uint8Array(localHeader);
    fileParts.push(localBytes, nameBytes, dataBytes);

    const centralHeader = new ArrayBuffer(46);
    const cv = new DataView(centralHeader);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);

    centralParts.push(new Uint8Array(centralHeader), nameBytes);
    offset += localBytes.length + nameBytes.length + size;
  });

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const allParts = [...fileParts, ...centralParts, new Uint8Array(eocd)];
  const totalBytes = allParts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(totalBytes);
  let cursor = 0;
  allParts.forEach((part) => {
    out.set(part, cursor);
    cursor += part.length;
  });
  return out;
};

const stripInvalidXmlChars = (raw) =>
  String(raw ?? '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

const escapeXml = (raw) =>
  stripInvalidXmlChars(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const colLetters = (colIndex1) => {
  let n = colIndex1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
};

const cellRef = (colIndex1, rowIndex1) => `${colLetters(colIndex1)}${rowIndex1}`;

/**
 * Shared style registry indices mapped to xl/styles.xml cellXfs.
 * Keep order synchronized with STYLESHEET_XML below.
 */
const STYLE = {
  DEFAULT: 0,
  BANNER_TITLE: 1,
  BANNER_SUB: 2,
  SECTION_HDR: 3,
  META_LABEL: 4,
  META_VALUE: 5,
  TABLE_HDR_LEFT: 6,
  TABLE_HDR_CENTER: 7,
  CELL_TEXT: 8,
  CELL_TEXT_BOLD: 9,
  CELL_CENTER: 10,
  CELL_CENTER_BOLD: 11,
  CELL_ALT_TEXT: 12,
  CELL_ALT_CENTER: 13,
  CELL_WRAP: 14,
  CELL_ALT_WRAP: 15,
  BADGE_GREEN: 16,
  BADGE_GREEN_LEFT: 17,
  BADGE_MUTED: 18,
  BADGE_ORANGE: 19,
  BADGE_ORANGE_LEFT: 20,
  KPI_LABEL: 21,
  KPI_VALUE: 22,
  KPI_VALUE_GREEN: 23,
  KPI_VALUE_ORANGE: 24,
  NOTE_MUTED: 25,
};

const STYLESHEET_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="10">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFC2410C"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF166534"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF94A3B8"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FF15803D"/><name val="Calibri"/></font>
  </fonts>
  <fills count="10">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF7ED"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E293B"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFAFBFD"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFEDD5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
  </fills>
  <borders count="4">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFE2E8F0"/></top>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFFDBA74"/></left>
      <right style="thin"><color rgb="FFFDBA74"/></right>
      <top style="thin"><color rgb="FFFDBA74"/></top>
      <bottom style="medium"><color rgb="FFEA580C"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="medium"><color rgb="FF0F172A"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="26">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="7" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="8" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="9" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="7" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
  <dxfs count="0"/>
  <tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>`;

const estimateWrappedLines = (text, colWidth) => {
  const str = String(text ?? '');
  if (!str) return 1;
  const usable = Math.max(8, (colWidth || 20) - 3);
  return str.split('\n').reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / usable)), 0);
};

const createSharedStrings = () => {
  const strings = [];
  const indexMap = new Map();
  const intern = (raw) => {
    const val = stripInvalidXmlChars(raw);
    if (indexMap.has(val)) return indexMap.get(val);
    const idx = strings.length;
    strings.push(val);
    indexMap.set(val, idx);
    return idx;
  };
  const toXml = () => {
    const items = strings
      .map((s) => `<si><t xml:space="preserve">${escapeXml(s)}</t></si>`)
      .join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${strings.length}">${items}</sst>`;
  };
  return { intern, toXml };
};

const buildWorksheetXml = ({
  columns,
  rows,
  merges = [],
  freezeSplit = null,
  autoFilterRef = null,
  tabColorRgb = 'FFEA580C',
  sharedStrings,
}) => {
  const colsXml = `<cols>${columns
    .map(
      (width, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${width}" customWidth="1"/>`
    )
    .join('')}</cols>`;

  const rowsXml = rows
    .map((rowSpec, rIdx) => {
      const rowNum = rIdx + 1;
      const heightAttr = rowSpec.height ? ` ht="${rowSpec.height}" customHeight="1"` : '';
      const cellsXml = rowSpec.cells
        .map((cell, cIdx) => {
          if (cell === null || cell === undefined) return '';
          const ref = cellRef(cIdx + 1, rowNum);
          const styleAttr = ` s="${cell.style ?? STYLE.DEFAULT}"`;
          if (typeof cell.value === 'number' && Number.isFinite(cell.value)) {
            return `<c r="${ref}"${styleAttr}><v>${cell.value}</v></c>`;
          }
          if (cell.value === '' || cell.value === undefined || cell.value === null) {
            return `<c r="${ref}"${styleAttr}/>`;
          }
          const sstIdx = sharedStrings.intern(cell.value);
          return `<c r="${ref}"${styleAttr} t="s"><v>${sstIdx}</v></c>`;
        })
        .join('');
      return `<row r="${rowNum}"${heightAttr}>${cellsXml}</row>`;
    })
    .join('');

  const paneXml = freezeSplit
    ? `<pane${freezeSplit.x ? ` xSplit="${freezeSplit.x}"` : ''}${freezeSplit.y ? ` ySplit="${freezeSplit.y}"` : ''} topLeftCell="${cellRef((freezeSplit.x || 0) + 1, (freezeSplit.y || 0) + 1)}" activePane="${freezeSplit.x && freezeSplit.y ? 'bottomRight' : 'bottomLeft'}" state="frozen"/>`
    : '';

  const autoFilterXml = autoFilterRef ? `<autoFilter ref="${autoFilterRef}"/>` : '';
  const mergesXml =
    merges.length > 0
      ? `<mergeCells count="${merges.length}">${merges.map((ref) => `<mergeCell ref="${ref}"/>`).join('')}</mergeCells>`
      : '';

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr>
    <tabColor rgb="${tabColorRgb}"/>
    <pageSetUpPr fitToPage="1"/>
  </sheetPr>
  <sheetViews>
    <sheetView workbookViewId="0" showGridLines="1">
      ${paneXml}
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="21"/>
  ${colsXml}
  <sheetData>${rowsXml}</sheetData>
  ${autoFilterXml}
  ${mergesXml}
  <pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.25" footer="0.25"/>
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
};

const padMergedRow = (startCol1, endCol1, text, style, totalCols) => {
  const cells = new Array(totalCols).fill(null);
  for (let c = startCol1; c <= endCol1; c += 1) {
    cells[c - 1] = { value: c === startCol1 ? text : '', style };
  }
  return cells;
};

const buildOverviewSheet = (report, sharedStrings) => {
  const cols = [26, 15, 15, 15, 15, 15, 15, 48];
  const merges = [
    'A1:H1',
    'A2:H2',
    'A4:H4',
    'B5:C5',
    'E5:F5',
    'G5:H5',
    'A6:B6',
    'C6:D6',
    'E6:F6',
    'G6:H6',
    'A7:B7',
    'C7:D7',
    'E7:F7',
    'G7:H7',
    'B10:D10',
    'F10:H10',
    'B11:H11',
    'A13:H13',
  ];
  const descLines = estimateWrappedLines(report.description, cols.slice(1).reduce((a, b) => a + b, 0));

  const rows = [
    {
      height: 32,
      cells: padMergedRow(1, 8, `KPL GLOBALINK EXIM  —  ${String(report.roleName).toUpperCase()} ACCESS & POLICY REPORT`, STYLE.BANNER_TITLE, 8),
    },
    {
      height: 22,
      cells: padMergedRow(1, 8, `Document Ref: ${report.docRef}   |   Generated: ${report.generatedOn}   |   Prepared By: ${report.preparedBy}`, STYLE.BANNER_SUB, 8),
    },
    { height: 10, cells: [] },
    {
      height: 24,
      cells: padMergedRow(1, 8, '1. ROLE GOVERNANCE OVERVIEW & USER DISTRIBUTION', STYLE.SECTION_HDR, 8),
    },
    {
      height: 22,
      cells: [
        { value: 'Role Name', style: STYLE.META_LABEL },
        { value: report.roleName, style: STYLE.CELL_TEXT_BOLD },
        { value: '', style: STYLE.CELL_TEXT_BOLD },
        { value: 'Portal Scope', style: STYLE.META_LABEL },
        { value: 'Admin -> Roles & Permissions', style: STYLE.CELL_TEXT },
        { value: '', style: STYLE.CELL_TEXT },
        { value: `${report.roleGranted}/${report.totalSlots} (${report.rolePct}%) • ${report.tier}`, style: report.rolePct >= 75 ? STYLE.BADGE_GREEN : STYLE.CELL_CENTER_BOLD },
        { value: '', style: report.rolePct >= 75 ? STYLE.BADGE_GREEN : STYLE.CELL_CENTER_BOLD },
      ],
    },
    {
      height: 20,
      cells: [
        { value: 'Total Assigned Users', style: STYLE.KPI_LABEL },
        { value: '', style: STYLE.KPI_LABEL },
        { value: 'Directory Users Listed', style: STYLE.KPI_LABEL },
        { value: '', style: STYLE.KPI_LABEL },
        { value: 'Inheriting Role Default', style: STYLE.KPI_LABEL },
        { value: '', style: STYLE.KPI_LABEL },
        { value: 'Custom User Overrides', style: STYLE.KPI_LABEL },
        { value: '', style: STYLE.KPI_LABEL },
      ],
    },
    {
      height: 28,
      cells: [
        { value: report.totalAssignedDisplay, style: STYLE.KPI_VALUE },
        { value: '', style: STYLE.KPI_VALUE },
        { value: report.directoryUsersCount, style: STYLE.KPI_VALUE },
        { value: '', style: STYLE.KPI_VALUE },
        { value: report.inheritedCount, style: STYLE.KPI_VALUE_GREEN },
        { value: '', style: STYLE.KPI_VALUE_GREEN },
        { value: report.customOverrideCount, style: report.customOverrideCount > 0 ? STYLE.KPI_VALUE_ORANGE : STYLE.KPI_VALUE },
        { value: '', style: report.customOverrideCount > 0 ? STYLE.KPI_VALUE_ORANGE : STYLE.KPI_VALUE },
      ],
    },
    { height: 8, cells: [] },
    {
      height: 22,
      cells: [
        { value: 'Role Status', style: STYLE.META_LABEL },
        { value: report.status, style: report.status === 'Active' ? STYLE.BADGE_GREEN : STYLE.BADGE_ORANGE },
        { value: 'Default Coverage', style: STYLE.META_LABEL },
        { value: `${report.rolePct}%`, style: STYLE.CELL_CENTER_BOLD },
        { value: 'Default Followers', style: STYLE.META_LABEL },
        { value: `${report.inheritedCount} users`, style: STYLE.BADGE_GREEN },
        { value: 'Custom Override Users', style: STYLE.META_LABEL },
        { value: `${report.customOverrideCount} users`, style: report.customOverrideCount > 0 ? STYLE.BADGE_ORANGE : STYLE.CELL_CENTER },
      ],
    },
    {
      height: 22,
      cells: [
        { value: 'Executive Tagline', style: STYLE.META_LABEL },
        { value: report.tagline, style: STYLE.CELL_TEXT },
        { value: '', style: STYLE.CELL_TEXT },
        { value: '', style: STYLE.CELL_TEXT },
        { value: 'Governance Tier', style: STYLE.META_LABEL },
        { value: `${report.tier} (${report.roleGranted} of ${report.totalSlots} scopes active across 8 modules)`, style: STYLE.CELL_TEXT },
        { value: '', style: STYLE.CELL_TEXT },
        { value: '', style: STYLE.CELL_TEXT },
      ],
    },
    {
      height: Math.max(24, descLines * 15 + 8),
      cells: [
        { value: 'Role Description', style: STYLE.META_LABEL },
        ...padMergedRow(1, 7, report.description, STYLE.CELL_WRAP, 7),
      ],
    },
    { height: 10, cells: [] },
    {
      height: 24,
      cells: padMergedRow(1, 8, `2. ROLE DEFAULT PERMISSIONS MATRIX (${report.roleGranted} / ${report.totalSlots} SCOPES ENABLED)`, STYLE.SECTION_HDR, 8),
    },
    {
      height: 24,
      cells: [
        { value: 'Module Name', style: STYLE.TABLE_HDR_LEFT },
        { value: 'View', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Create', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Edit', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Delete', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Export', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Approve', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Enabled Scopes Summary', style: STYLE.TABLE_HDR_LEFT },
      ],
    },
  ];

  report.matrixRows.forEach((m, idx) => {
    const isAlt = idx % 2 === 1;
    const summaryText = `${m.enabledCount} / 6 (${m.enabledSummary})`;
    const summaryLines = estimateWrappedLines(summaryText, cols[7]);
    rows.push({
      height: Math.max(22, summaryLines * 15 + 6),
      cells: [
        { value: m.label, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT_BOLD },
        ...m.actions.map((a) => ({
          value: a.allowed ? 'Granted' : 'Restricted',
          style: a.allowed ? STYLE.BADGE_GREEN : STYLE.BADGE_MUTED,
        })),
        { value: summaryText, style: isAlt ? STYLE.CELL_ALT_WRAP : STYLE.CELL_WRAP },
      ],
    });
  });

  rows.push({ height: 10, cells: [] });
  rows.push({
    height: 20,
    cells: padMergedRow(
      1,
      8,
      'Note: Use the "Assigned Users" and "User x Module Matrix" tabs at the bottom of Excel to inspect per-user role assignments and custom permission overrides.',
      STYLE.NOTE_MUTED,
      8
    ),
  });
  merges.push(`A${rows.length}:H${rows.length}`);

  return buildWorksheetXml({
    columns: cols,
    rows,
    merges,
    freezeSplit: null,
    sharedStrings,
  });
};

const buildAssignedUsersSheet = (report, sharedStrings) => {
  const cols = [6, 22, 29, 20, 15, 22, 25, 16, 36, 56];
  const merges = ['A1:J1', 'A2:J2'];
  const rows = [
    {
      height: 30,
      cells: padMergedRow(
        1,
        10,
        `${String(report.roleName).toUpperCase()} — ASSIGNED DIRECTORY USERS & EFFECTIVE PERMISSIONS`,
        STYLE.BANNER_TITLE,
        10
      ),
    },
    {
      height: 22,
      cells: padMergedRow(
        1,
        10,
        `${report.directoryUsersCount} Directory Users Listed  •  ${report.totalAssignedDisplay} Total Role Allocation  •  ${report.inheritedCount} Inheriting Default  •  ${report.customOverrideCount} Custom Overrides`,
        STYLE.BANNER_SUB,
        10
      ),
    },
    { height: 8, cells: [] },
    {
      height: 26,
      cells: [
        { value: '#', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Full Name', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Email Address', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Department', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Status', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Last Login', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Permission Mode', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Access Scope', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Custom Overrides vs Role Default', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Granted Module Permissions (Structured Breakdown)', style: STYLE.TABLE_HDR_LEFT },
      ],
    },
  ];

  if (report.userRows.length === 0) {
    merges.push('A5:J5');
    rows.push({
      height: 26,
      cells: padMergedRow(1, 10, 'No directory users are currently assigned to this role.', STYLE.CELL_CENTER, 10),
    });
  } else {
    report.userRows.forEach((u, idx) => {
      const isAlt = idx % 2 === 1;
      const overrideText = u.overrideMultiline || u.overrideSummary;
      const grantedText = u.grantedMultiline || u.grantedSummary;
      const maxLines = Math.max(
        estimateWrappedLines(overrideText, cols[8]),
        estimateWrappedLines(grantedText, cols[9]),
        2
      );
      rows.push({
        height: Math.min(260, Math.max(28, maxLines * 14.5 + 10)),
        cells: [
          { value: u.index, style: isAlt ? STYLE.CELL_ALT_CENTER : STYLE.CELL_CENTER_BOLD },
          { value: u.name, style: STYLE.CELL_TEXT_BOLD },
          { value: u.email, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: u.department, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: u.status, style: u.status === 'Active' ? STYLE.BADGE_GREEN : STYLE.BADGE_ORANGE },
          { value: u.lastLogin, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: u.policyMode, style: u.isCustom ? STYLE.BADGE_ORANGE : STYLE.BADGE_GREEN },
          { value: `${u.granted} / ${u.totalSlots} (${u.pct}%)`, style: isAlt ? STYLE.CELL_ALT_CENTER : STYLE.CELL_CENTER_BOLD },
          { value: overrideText, style: u.isCustom ? STYLE.BADGE_ORANGE_LEFT : isAlt ? STYLE.CELL_ALT_WRAP : STYLE.CELL_WRAP },
          { value: grantedText, style: isAlt ? STYLE.CELL_ALT_WRAP : STYLE.CELL_WRAP },
        ],
      });
    });
  }

  return buildWorksheetXml({
    columns: cols,
    rows,
    merges,
    freezeSplit: { x: 2, y: 4 },
    autoFilterRef: `A4:J${Math.max(4, rows.length)}`,
    sharedStrings,
  });
};

const buildUserModuleMatrixSheet = (report, sharedStrings) => {
  const sampleModules = report.matrixRows || [];
  const baseCols = [6, 22, 28, 19, 24, 15];
  const moduleCols = sampleModules.map(() => 24);
  const cols = [...baseCols, ...moduleCols];
  const totalCols = cols.length;
  const lastCol = colLetters(totalCols);
  const merges = [`A1:${lastCol}1`, `A2:${lastCol}2`];

  const rows = [
    {
      height: 30,
      cells: padMergedRow(
        1,
        totalCols,
        `${String(report.roleName).toUpperCase()} — PER-USER × MODULE PERMISSIONS MATRIX`,
        STYLE.BANNER_TITLE,
        totalCols
      ),
    },
    {
      height: 22,
      cells: padMergedRow(
        1,
        totalCols,
        'Orange cells highlight module permissions customized for an individual user relative to the Role Default.',
        STYLE.BANNER_SUB,
        totalCols
      ),
    },
    { height: 8, cells: [] },
    {
      height: 28,
      cells: [
        { value: '#', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Full Name', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Email Address', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Department', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Permission Mode', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Total Scopes', style: STYLE.TABLE_HDR_CENTER },
        ...sampleModules.map((m) => ({ value: m.label, style: STYLE.TABLE_HDR_CENTER })),
      ],
    },
  ];

  if (report.userRows.length === 0) {
    merges.push(`A5:${lastCol}5`);
    rows.push({
      height: 26,
      cells: padMergedRow(1, totalCols, 'No directory users are currently assigned to this role.', STYLE.CELL_CENTER, totalCols),
    });
  } else {
    report.userRows.forEach((u, idx) => {
      const isAlt = idx % 2 === 1;
      const cells = u.moduleCells || [];
      const maxModuleLines = cells.reduce(
        (max, mc) => Math.max(max, estimateWrappedLines(mc.actionsText, 24)),
        2
      );
      rows.push({
        height: Math.min(120, Math.max(26, maxModuleLines * 14.5 + 8)),
        cells: [
          { value: u.index, style: isAlt ? STYLE.CELL_ALT_CENTER : STYLE.CELL_CENTER_BOLD },
          { value: u.name, style: STYLE.CELL_TEXT_BOLD },
          { value: u.email, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: u.department, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: u.policyMode, style: u.isCustom ? STYLE.BADGE_ORANGE : STYLE.BADGE_GREEN },
          { value: `${u.granted} / ${u.totalSlots}`, style: isAlt ? STYLE.CELL_ALT_CENTER : STYLE.CELL_CENTER_BOLD },
          ...cells.map((mc) => ({
            value: mc.actionsText,
            style: mc.isOverridden
              ? STYLE.BADGE_ORANGE
              : mc.hasAccess
                ? STYLE.BADGE_GREEN_LEFT
                : STYLE.BADGE_MUTED,
          })),
        ],
      });
    });
  }

  return buildWorksheetXml({
    columns: cols,
    rows,
    merges,
    freezeSplit: { x: 2, y: 4 },
    autoFilterRef: `A4:${lastCol}${Math.max(4, rows.length)}`,
    sharedStrings,
  });
};

const buildActivityLogSheet = (report, sharedStrings) => {
  const cols = [24, 28, 20, 24, 62];
  const merges = ['A1:E1', 'A2:E2'];
  const rows = [
    {
      height: 30,
      cells: padMergedRow(
        1,
        5,
        `${String(report.roleName).toUpperCase()} — GOVERNANCE & POLICY AUDIT LOG`,
        STYLE.BANNER_TITLE,
        5
      ),
    },
    {
      height: 22,
      cells: padMergedRow(
        1,
        5,
        `Document Ref: ${report.docRef}   |   Recent Role & Individual Access Governance Changes`,
        STYLE.BANNER_SUB,
        5
      ),
    },
    { height: 8, cells: [] },
    {
      height: 24,
      cells: [
        { value: 'Timestamp', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Governance Event', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Role / Scope', style: STYLE.TABLE_HDR_CENTER },
        { value: 'Actor', style: STYLE.TABLE_HDR_LEFT },
        { value: 'Change Details', style: STYLE.TABLE_HDR_LEFT },
      ],
    },
  ];

  const events = report.relatedActivities || [];
  if (events.length === 0) {
    merges.push('A5:E5');
    rows.push({
      height: 26,
      cells: padMergedRow(1, 5, 'No recent role policy events logged in this session.', STYLE.CELL_CENTER, 5),
    });
  } else {
    events.forEach((act, idx) => {
      const isAlt = idx % 2 === 1;
      const detailLines = estimateWrappedLines(act.detail, cols[4]);
      rows.push({
        height: Math.max(22, detailLines * 15 + 8),
        cells: [
          { value: act.timestamp, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: act.title, style: STYLE.CELL_TEXT_BOLD },
          { value: act.roleName, style: STYLE.BADGE_GREEN },
          { value: act.actor, style: isAlt ? STYLE.CELL_ALT_TEXT : STYLE.CELL_TEXT },
          { value: act.detail, style: isAlt ? STYLE.CELL_ALT_WRAP : STYLE.CELL_WRAP },
        ],
      });
    });
  }

  return buildWorksheetXml({
    columns: cols,
    rows,
    merges,
    freezeSplit: { y: 4 },
    autoFilterRef: `A4:E${Math.max(4, rows.length)}`,
    sharedStrings,
  });
};

export const buildRolePolicyWorkbookBytes = (report) => {
  const sharedStrings = createSharedStrings();
  const sheet1 = buildOverviewSheet(report, sharedStrings);
  const sheet2 = buildAssignedUsersSheet(report, sharedStrings);
  const sheet3 = buildUserModuleMatrixSheet(report, sharedStrings);
  const sheet4 = buildActivityLogSheet(report, sharedStrings);

  const sheetsMeta = [
    { name: 'Overview & Matrix', xml: sheet1 },
    { name: 'Assigned Users', xml: sheet2 },
    { name: 'User x Module Matrix', xml: sheet3 },
    { name: 'Policy Activity Log', xml: sheet4 },
  ];

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
  ${sheetsMeta
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join('\n  ')}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheetsMeta
      .map(
        (s, i) =>
          `<sheet name="${escapeXml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
      )
      .join('\n    ')}
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheetsMeta
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join('\n  ')}
  <Relationship Id="rId${sheetsMeta.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId${sheetsMeta.length + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`;

  const entries = [
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: rootRelsXml },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { name: 'xl/styles.xml', content: STYLESHEET_XML },
    { name: 'xl/sharedStrings.xml', content: sharedStrings.toXml() },
    ...sheetsMeta.map((s, i) => ({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      content: s.xml,
    })),
  ];

  return createZipArchive(entries);
};

export const triggerExcelWorkbookDownload = (filename, workbookBytes) => {
  const blob = new Blob([workbookBytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
