// Branded report downloads: PDF (jsPDF + autoTable) and Excel (ExcelJS).
// Both are loaded only when someone clicks download, so the shop stays light.
import markWhite from '../assets/logo-mark-white.svg'
import seaWhite from '../assets/logo-seafood-white.svg'
import { SITE } from '../data/site.js'

const NAVY = '#0d1840', ROYAL = '#344a92', SUN = '#f2d022', ICE = '#eef2fb', LINE = '#d6ddef', INK = '#0f1a3d', MUTED = '#5b6788'
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const argb = h => 'FF' + h.slice(1).toUpperCase()

const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })

// The white Sirilak logo drawn on a transparent canvas, as a PNG for both files.
let logoCache
export async function logoPng() {
  if (logoCache) return logoCache
  const [m, s] = await Promise.all([loadImg(markWhite), loadImg(seaWhite)])
  const H = 120, mw = m.width / m.height * H, sh = H * 0.42, sw = s.width / s.height * sh, gap = 34
  const c = document.createElement('canvas'); c.width = Math.ceil(mw + gap * 2 + 4 + sw); c.height = H
  const g = c.getContext('2d')
  g.drawImage(m, 0, 0, mw, H)
  g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(mw + gap, H * 0.18, 3, H * 0.64)
  g.drawImage(s, mw + gap * 2 + 4, (H - sh) / 2 + 2, sw, sh)
  logoCache = { data: c.toDataURL('image/png'), w: c.width, h: c.height }
  return logoCache
}

// col: { key, label, type: 'text' | 'int' | 'kg' | 'money' | 'pct', total }
const fmt = (v, type) => {
  if (v == null || v === '') return ''
  if (type === 'money') return 'Rs ' + Math.round(v).toLocaleString('en-LK')
  if (type === 'kg') return (+v).toLocaleString('en-LK', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  if (type === 'pct') return `${(+v).toFixed(1)}%`
  if (type === 'int') return Math.round(v).toLocaleString('en-LK')
  return String(v)
}
const niceDate = d => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const stamp = () => new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

export async function reportPdf({ title, from, to, cols, rows, totals, summary = [], by, file }) {
  const [{ jsPDF }, { autoTable }, logo] = await Promise.all([import('jspdf'), import('jspdf-autotable'), logoPng()])
  const wide = cols.length > 5
  const doc = new jsPDF({ orientation: wide ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 14

  const header = () => {
    doc.setFillColor(...hex(NAVY)); doc.rect(0, 0, W, 26, 'F')
    doc.setFillColor(...hex(SUN)); doc.rect(0, 26, W, 1.2, 'F')
    const lh = 12, lw = logo.w / logo.h * lh
    doc.addImage(logo.data, 'PNG', M, 7, lw, lh)
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(13)
    doc.text(title, W - M, 12.5, { align: 'right' })
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(200, 210, 235)
    doc.text(`${niceDate(from)} to ${niceDate(to)}`, W - M, 18.5, { align: 'right' })
  }
  header()

  // Report facts
  let y = 37
  doc.setTextColor(...hex(INK)); doc.setFont('helvetica', 'bold'); doc.setFontSize(18)
  doc.text(title, M, y)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...hex(MUTED))
  doc.text(`Period: ${niceDate(from)} to ${niceDate(to)}     Generated: ${stamp()}${by ? `     By: ${by}` : ''}`, M, y + 6)

  // Summary boxes
  y += 12
  if (summary.length) {
    const n = summary.length, gap = 4, bw = (W - M * 2 - gap * (n - 1)) / n
    summary.forEach((s, i) => {
      const x = M + i * (bw + gap)
      doc.setFillColor(...hex(i === 0 ? ROYAL : ICE)); doc.roundedRect(x, y, bw, 18, 2.5, 2.5, 'F')
      doc.setFontSize(8); doc.setTextColor(...(i === 0 ? [220, 228, 250] : hex(MUTED))); doc.text(s.label, x + 4, y + 6)
      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...(i === 0 ? [255, 255, 255] : hex(INK))); doc.text(s.value, x + 4, y + 14)
      doc.setFont('helvetica', 'normal')
    })
    y += 24
  }

  const right = cols.map((c, i) => [i, c.type === 'text' ? 'left' : 'right'])
  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M, top: 34, bottom: 18 },
    head: [cols.map(c => c.label)],
    body: rows.map(r => cols.map(c => fmt(r[c.key], c.type))),
    foot: [cols.map((c, i) => i === 0 ? 'Total' : c.key in totals ? fmt(totals[c.key], c.type) : '')],
    showFoot: 'lastPage',
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: { top: 2.6, bottom: 2.6, left: 3, right: 3 }, textColor: hex(INK), lineColor: hex(LINE), lineWidth: { bottom: 0.2 } },
    headStyles: { fillColor: hex(ROYAL), textColor: [255, 255, 255], fontStyle: 'bold', lineWidth: 0 },
    footStyles: { fillColor: hex(SUN), textColor: hex(NAVY), fontStyle: 'bold', lineWidth: 0 },
    alternateRowStyles: { fillColor: [247, 249, 254] },
    columnStyles: Object.fromEntries(right.map(([i, a]) => [i, { halign: a, ...(i === 0 ? { fontStyle: 'bold' } : {}) }])),
    didParseCell: d => { if ((d.section === 'head' || d.section === 'foot') && d.column.index > 0 && cols[d.column.index].type !== 'text') d.cell.styles.halign = 'right' },
    didDrawPage: () => { if (doc.internal.getCurrentPageInfo().pageNumber > 1) header() },
  })

  // Footer on every page
  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    doc.setDrawColor(...hex(LINE)); doc.setLineWidth(0.3); doc.line(M, H - 12, W - M, H - 12)
    doc.setFontSize(7.5); doc.setTextColor(...hex(MUTED))
    doc.text(`${SITE.legalName || 'Sirilak Seafood (Pvt) Ltd'}  ·  ${SITE.address || ''}  ·  ${SITE.phone || ''}`, M, H - 7)
    doc.text(`Page ${p} of ${pages}`, W - M, H - 7, { align: 'right' })
  }
  download(doc.output('blob'), `${file}.pdf`)
}

export async function reportXlsx({ title, from, to, cols, rows, summary = [], by, file }) {
  const [{ default: ExcelJS }, logo] = await Promise.all([import('exceljs'), logoPng()])
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Sirilak Sea Food'; wb.created = new Date()
  const ws = wb.addWorksheet(title.slice(0, 31), {
    views: [{ state: 'frozen', ySplit: 8, showGridLines: false }],
    pageSetup: { paperSize: 9, orientation: cols.length > 5 ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.6, header: 0.2, footer: 0.3 } },
    headerFooter: { oddFooter: '&L&8Sirilak Sea Food&C&8' + title + '&R&8Page &P of &N' },
  })
  const n = cols.length
  const last = String.fromCharCode(64 + n)
  ws.columns = cols.map(c => ({ key: c.key, width: c.type === 'text' ? (c.key === 'item' ? 36 : 18) : 15 }))

  // Rows 1-3: navy band with the logo and the title
  for (let r = 1; r <= 3; r++) { ws.getRow(r).height = r === 2 ? 26 : 14; for (let c = 1; c <= n; c++) ws.getCell(r, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(NAVY) } } }
  for (let c = 1; c <= n; c++) ws.getCell(4, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(SUN) } }
  ws.getRow(4).height = 4
  const img = wb.addImage({ base64: logo.data, extension: 'png' })
  ws.addImage(img, { tl: { col: 0.15, row: 0.45 }, ext: { width: logo.w / logo.h * 34, height: 34 } })
  const t = ws.getCell(2, n); t.value = title; t.font = { name: 'Calibri', size: 15, bold: true, color: { argb: 'FFFFFFFF' } }; t.alignment = { horizontal: 'right', vertical: 'middle' }
  const sub = ws.getCell(3, n); sub.value = `${niceDate(from)} to ${niceDate(to)}`; sub.font = { size: 9, color: { argb: 'FFC8D2EB' } }; sub.alignment = { horizontal: 'right' }

  // Row 6: facts. Row 8: table header.
  ws.mergeCells(`A6:${last}6`)
  const facts = ws.getCell('A6')
  facts.value = `Period: ${niceDate(from)} to ${niceDate(to)}    Generated: ${stamp()}${by ? `    By: ${by}` : ''}${summary.length ? '    ' + summary.map(s => `${s.label}: ${s.value}`).join('    ') : ''}`
  facts.font = { size: 9, color: { argb: argb(MUTED) } }

  const head = ws.getRow(8)
  cols.forEach((c, i) => {
    const cell = head.getCell(i + 1)
    cell.value = c.label
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(ROYAL) } }
    cell.alignment = { horizontal: c.type === 'text' ? 'left' : 'right', vertical: 'middle', indent: 1 }
  })
  head.height = 22

  const numFmt = { money: '"Rs" #,##0', int: '#,##0', kg: '#,##0.0', pct: '0.0"%"' }
  rows.forEach((r, ri) => {
    const row = ws.getRow(9 + ri)
    cols.forEach((c, i) => {
      const cell = row.getCell(i + 1)
      cell.value = c.type === 'text' ? r[c.key] : +r[c.key]
      if (numFmt[c.type]) cell.numFmt = numFmt[c.type]
      cell.alignment = { horizontal: c.type === 'text' ? 'left' : 'right', vertical: 'middle', indent: 1 }
      cell.border = { bottom: { style: 'thin', color: { argb: argb(LINE) } } }
      if (ri % 2) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF7F9FE' } }
      if (i === 0) cell.font = { bold: true }
    })
    row.height = 18
  })

  // Totals with real SUM formulas, so they stay right if someone edits a number.
  const first = 9, end = 8 + rows.length, tr = ws.getRow(end + 1)
  cols.forEach((c, i) => {
    const cell = tr.getCell(i + 1), col = String.fromCharCode(65 + i)
    if (i === 0) cell.value = 'Total'
    else if (c.total && rows.length) cell.value = { formula: `SUM(${col}${first}:${col}${end})`, result: rows.reduce((s, r) => s + (+r[c.key] || 0), 0) }
    if (numFmt[c.type]) cell.numFmt = numFmt[c.type]
    cell.font = { bold: true, color: { argb: argb(NAVY) } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(SUN) } }
    cell.alignment = { horizontal: c.type === 'text' ? 'left' : 'right', indent: 1 }
  })
  tr.height = 22
  ws.autoFilter = { from: { row: 8, column: 1 }, to: { row: end, column: n } }

  const foot = ws.getCell(`A${end + 3}`)
  foot.value = `${SITE.legalName || 'Sirilak Seafood (Pvt) Ltd'} · ${SITE.address || ''} · ${SITE.phone || ''}`
  foot.font = { size: 8, italic: true, color: { argb: argb(MUTED) } }

  const buf = await wb.xlsx.writeBuffer()
  download(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${file}.xlsx`)
}
