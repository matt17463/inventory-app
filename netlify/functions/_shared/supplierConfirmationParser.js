function clean(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function money(value) {
  const parsed = Number(String(value ?? '').replace(/[$,]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function integer(value) {
  const parsed = Number(String(value ?? '').replace(/[,]/g, ''));
  return Number.isFinite(parsed) ? Math.round(parsed) : 0;
}

function near(value, target, tolerance = 6) {
  return Math.abs(Number(value) - Number(target)) <= tolerance;
}

function regionForAnchor(cells, anchors, index) {
  const anchor = anchors[index];
  const upper = index === 0 ? Number.POSITIVE_INFINITY : (anchors[index - 1].y + anchor.y) / 2;
  const lower = index === anchors.length - 1 ? Number.NEGATIVE_INFINITY : (anchor.y + anchors[index + 1].y) / 2;
  return cells.filter((cell) => cell.y < upper && cell.y >= lower);
}

function joinedCells(cells) {
  return clean([...cells]
    .sort((left, right) => right.y - left.y || left.x - right.x)
    .map((cell) => cell.str)
    .join(' '));
}

function nearest(cells, anchor, predicate) {
  return [...cells]
    .filter(predicate)
    .sort((left, right) => Math.abs(left.y - anchor.y) - Math.abs(right.y - anchor.y) || left.x - right.x)[0] || null;
}

function inferredStyle(description) {
  const match = clean(description).match(/-\s*([A-Z0-9][A-Z0-9-]*)\s*$/i);
  return match ? match[1] : '';
}

function inferredBrand(description) {
  return clean(description).split(/\s+-\s+/)[0] || '';
}

function audienceFor(description) {
  const normalized = clean(description).toUpperCase();
  if (normalized.includes('YOUTH') || normalized.includes('KIDS')) return 'youth';
  if (normalized.includes('LADIES') || normalized.includes("WOMEN'S") || normalized.includes('WOMENS')) return 'womens';
  if (normalized.includes("MEN'S") || normalized.includes('MENS') || normalized.includes('UNISEX')) return 'adult';
  return '';
}

function pageCells(page) {
  return (page?.cells || [])
    .map((cell) => ({ x: Number(cell.x || 0), y: Number(cell.y || 0), str: clean(cell.str) }))
    .filter((cell) => cell.str);
}

function findHeaderValue(pages, labelPattern, valuePattern, options = {}) {
  for (const page of pages) {
    const cells = pageCells(page);
    const label = cells.find((cell) => labelPattern.test(cell.str));
    if (!label) continue;
    const candidates = cells.filter((cell) => valuePattern.test(cell.str) && cell.str !== label.str);
    const ranked = candidates.sort((left, right) => {
      const leftScore = Math.abs(left.y - label.y) + (left.y > label.y ? 100 : 0) + Math.abs(left.x - label.x) * 0.1;
      const rightScore = Math.abs(right.y - label.y) + (right.y > label.y ? 100 : 0) + Math.abs(right.x - label.x) * 0.1;
      return leftScore - rightScore;
    });
    const found = ranked.find((cell) => options.excludePattern ? !options.excludePattern.test(cell.str) : true);
    if (found) return clean(found.str.match(valuePattern)?.[0] || found.str);
  }
  return '';
}

function sameRowValue(pages, labelPattern, valuePattern) {
  for (const page of pages) {
    const cells = pageCells(page);
    const label = cells.find((cell) => labelPattern.test(cell.str));
    if (!label) continue;
    const value = cells
      .filter((cell) => cell.x > label.x && near(cell.y, label.y, 4) && valuePattern.test(cell.str))
      .sort((left, right) => left.x - right.x)[0];
    if (value) return clean(value.str.match(valuePattern)?.[0] || value.str);
  }
  return '';
}

function parseSsActivewear(pages) {
  const lines = [];
  const unparsedRows = [];
  for (const page of pages) {
    const cells = pageCells(page);
    const anchors = cells
      .filter((cell) => cell.x < 65 && /^[0-9A-F]{8}\*?$/i.test(cell.str))
      .sort((left, right) => right.y - left.y);

    anchors.forEach((anchor) => {
      // S&S prints each item on one visual row. Keeping the region tight prevents
      // page headers/footers from being attached to the first or last item.
      const region = cells.filter((cell) => near(cell.y, anchor.y, 8));
      const continuation = cells.filter((cell) => cell.y < anchor.y - 7 && cell.y >= anchor.y - 16);
      // Drop-ship warehouse layouts place Size at x≈419.95; main warehouse
      // layouts place it around x≈437. Both must be accepted.
      const sizeCell = nearest(region, anchor, (cell) => cell.x >= 410 && cell.x < 480 && near(cell.y, anchor.y, 8));
      const quantityCell = nearest(region, anchor, (cell) => cell.x >= 480 && cell.x < 520 && /^\d+$/.test(cell.str) && near(cell.y, anchor.y, 8));
      const priceCell = nearest(region, anchor, (cell) => cell.x >= 520 && cell.x < 560 && /^\d+[.,]\d{2}$/.test(cell.str) && near(cell.y, anchor.y, 8));
      const totalCell = nearest(region, anchor, (cell) => cell.x >= 560 && /^\d+[.,]\d{2}$/.test(cell.str) && near(cell.y, anchor.y, 8));
      const description = joinedCells([...region, ...continuation].filter((cell) => cell.x >= 70 && cell.x < 335));
      const color = joinedCells([...region, ...continuation].filter((cell) => cell.x >= 335 && cell.x < 410));
      const size = clean(sizeCell?.str);
      const quantity = integer(quantityCell?.str);
      if (!size || quantity <= 0) {
        unparsedRows.push(`page ${page.pageNumber || 1}, SKU ${anchor.str}`);
        return;
      }

      lines.push({
        supplier_line_key: anchor.str.replace(/\*$/, ''),
        supplier_sku: anchor.str.replace(/\*$/, ''),
        description,
        brand: inferredBrand(description),
        style: inferredStyle(description),
        color,
        size,
        audience: audienceFor(description),
        ordered_quantity: quantity,
        unit_cost: money(priceCell?.str),
        line_total: money(totalCell?.str),
        source_page: Number(page.pageNumber || 1),
      });
    });
  }

  // Fail closed rather than silently importing only the first warehouse.
  if (unparsedRows.length) {
    throw new Error(`Could not read ${unparsedRows.length} S&S order line(s): ${unparsedRows.slice(0, 5).join('; ')}. No inventory was changed.`);
  }

  const headerCells = pages.flatMap(pageCells);
  const confirmationLabel = headerCells.find((cell) => /Order Confirmation:\s*\d+/i.test(cell.str));
  const invoiceLabel = headerCells.find((cell) => /Invoice:\s*\d+/i.test(cell.str));
  const orderLabel = headerCells.find((cell) => /^Order:\s*\d+/i.test(cell.str));

  const confirmationOrderNumber = clean(
    confirmationLabel?.str.match(/Order Confirmation:\s*(\d+)/i)?.[1],
  );
  const invoiceOrderNumber = clean(orderLabel?.str.match(/^Order:\s*(\d+)/i)?.[1])
    || sameRowValue(pages, /^Order:\s*$/i, /^\d+$/);
  const orderNumber = confirmationOrderNumber || invoiceOrderNumber;

  const inlineOrderDate = clean(
    headerCells
      .map((cell) => cell.str.match(/Order Date:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i)?.[1])
      .find(Boolean),
  );
  const orderDate = confirmationOrderNumber
    ? findHeaderValue(pages, /Order Confirmation:/i, /\d{1,2}\/\d{1,2}\/\d{4}/)
    : inlineOrderDate || sameRowValue(pages, /^Order Date:\s*$/i, /^\d{1,2}\/\d{1,2}\/\d{4}$/)
      || findHeaderValue(pages, /^Order Date:/i, /\d{1,2}\/\d{1,2}\/\d{4}/);

  // S&S leaves PO blank on some documents. Only accept a standalone value on
  // the PO label's own row so nearby header labels cannot be mistaken for a PO.
  const poNumber = sameRowValue(
    pages,
    confirmationOrderNumber ? /^PO Number:/i : /^PO:/i,
    /^(?!.*:)[A-Z0-9-]{3,}$/i,
  );

  return {
    supplier_key: 'ss_activewear',
    supplier_name: 'S&S Activewear',
    order_number: orderNumber,
    po_number: poNumber,
    order_date: orderDate,
    document_type: invoiceLabel ? 'invoice' : 'order_confirmation',
    invoice_number: clean(invoiceLabel?.str.match(/Invoice:\s*(\d+)/i)?.[1]),
    lines,
  };
}

const MOMENTEC_SIZE_CODES = {
  XXS: '2S', XS: 'XS', S: 'S', M: 'M', L: 'L', XL: 'XL',
  '2XL': '2XL', '3XL': '3XL', '4XL': '4XL', '5XL': '5XL',
};

function splitMomentecItem(rawItem, displayedSize, explicitColor) {
  const text = clean(rawItem).replace(/\s+/g, ' ');
  const prefix = text.match(/^([A-Z0-9]+\.[A-Z0-9]+\.)/i)?.[1] || '';
  if (!prefix) return { supplierSku: text, color: clean(explicitColor), style: text.split('.')[0] || '' };
  const rest = text.slice(prefix.length);
  const expectedCode = MOMENTEC_SIZE_CODES[clean(displayedSize).toUpperCase()] || clean(displayedSize).toUpperCase();
  const code = rest.toUpperCase().startsWith(expectedCode) ? rest.slice(0, expectedCode.length) : (rest.match(/^[A-Z0-9]+/)?.[0] || '');
  const suffix = clean(rest.slice(code.length));
  return {
    supplierSku: `${prefix}${code}`,
    color: clean(explicitColor) || suffix,
    style: prefix.split('.')[0] || '',
  };
}

function parseMomentec(pages) {
  const lines = [];
  for (const page of pages) {
    const cells = pageCells(page);
    const anchors = cells
      .filter((cell) => cell.x < 45 && (/^\d{1,4}$/.test(cell.str) || /^\d{1,4}\s+[A-Z0-9]+\.[A-Z0-9]+\./i.test(cell.str)) && cell.y > 30)
      .map((cell) => {
        const merged = cell.str.match(/^(\d{1,4})\s+(.+)$/);
        return merged ? { ...cell, str: merged[1], mergedItem: merged[2] } : cell;
      })
      .sort((left, right) => right.y - left.y);

    anchors.forEach((anchor, index) => {
      const region = regionForAnchor(cells, anchors, index);
      const itemCell = anchor.mergedItem
        ? { x: 49.8, y: anchor.y, str: anchor.mergedItem }
        : nearest(region, anchor, (cell) => cell.x >= 45 && cell.x < 190 && /\./.test(cell.str) && near(cell.y, anchor.y, 6));
      const explicitColor = nearest(region, anchor, (cell) => cell.x >= 130 && cell.x < 190 && near(cell.y, anchor.y, 6));
      const sizeCell = nearest(region, anchor, (cell) => cell.x >= 190 && cell.x < 230 && near(cell.y, anchor.y, 6));
      const quantityCell = nearest(region, anchor, (cell) => cell.x >= 420 && cell.x < 480 && /^\d+$/.test(cell.str) && near(cell.y, anchor.y, 6));
      const priceCell = nearest(region, anchor, (cell) => cell.x >= 480 && cell.x < 525 && /^\d+[.,]\d{2}$/.test(cell.str) && near(cell.y, anchor.y, 6));
      const totalCell = nearest(region, anchor, (cell) => cell.x >= 525 && /^\d+[.,]\d{2}$/.test(cell.str) && near(cell.y, anchor.y, 6));
      const size = clean(sizeCell?.str);
      const quantity = integer(quantityCell?.str);
      if (!itemCell || !size || quantity <= 0) return;

      const description = joinedCells(region.filter((cell) => (
        cell.x >= 45 && cell.x < 400 && cell.y < anchor.y - 6 && cell.y >= anchor.y - 26 && !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(cell.str)
      )));
      const item = splitMomentecItem(itemCell.str, size, explicitColor?.str);
      lines.push({
        supplier_line_key: item.supplierSku || `${page.pageNumber}-${anchor.str}`,
        supplier_sku: item.supplierSku,
        description,
        brand: '',
        style: item.style,
        color: item.color,
        size,
        audience: audienceFor(description),
        ordered_quantity: quantity,
        unit_cost: money(priceCell?.str),
        line_total: money(totalCell?.str),
        source_page: Number(page.pageNumber || 1),
        source_line_number: integer(anchor.str),
      });
    });
  }

  const descriptionByStyle = new Map();
  lines.forEach((line) => {
    if (line.description && !descriptionByStyle.has(line.style)) descriptionByStyle.set(line.style, line.description);
  });
  lines.forEach((line) => {
    if (!line.description) line.description = descriptionByStyle.get(line.style) || '';
    if (!line.audience) line.audience = audienceFor(line.description);
  });

  const orderNumber = pages.flatMap(pageCells).find((cell) => /^\d{10}$/.test(cell.str))?.str || '';
  const poNumber = findHeaderValue(pages, /Purchase Order Number/i, /^\d{8}$/);
  const orderDate = pages.flatMap(pageCells).find((cell) => /^\d{2}\/\d{2}\/\d{4}$/.test(cell.str))?.str || '';
  return {
    supplier_key: 'momentec',
    supplier_name: 'Momentec',
    order_number: clean(orderNumber),
    po_number: clean(poNumber),
    order_date: clean(orderDate),
    lines,
  };
}


function parseJdsIndustries(pages) {
  const allCells = pages.flatMap(pageCells);
  const fullText = allCells.map((cell) => cell.str).join(' ');
  const orderNumber = fullText.match(/Order Number:\s*(\d{5,})/i)?.[1]
    || findHeaderValue(pages, /Order Number:/i, /^\d{5,}$/);
  const orderDate = fullText.match(/Placed Date:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i)?.[1]
    || sameRowValue(pages, /Placed Date:/i, /^\d{1,2}\/\d{1,2}\/\d{4}$/);
  const poNumber = fullText.match(/P\.O\.:\s*([A-Z0-9-]+)/i)?.[1] || '';
  const lines = [];
  const parseAmount = (value) => money(String(value ?? '').replace(/^\./, '0.'));
  const isMoney = (value) => /^\$?(?:\d+)?\.\d{2,3}$/.test(clean(value));

  for (const page of pages) {
    const cells = pageCells(page);
    const anchors = cells
      .filter((cell) => cell.x >= 155 && cell.x < 240 && /^[A-Z][A-Z0-9-]{3,}$/i.test(cell.str)
        && cells.some((candidate) => candidate.x >= 450 && candidate.x < 480
          && near(candidate.y, cell.y, 5) && /^\d{1,3}$/.test(candidate.str)))
      .sort((a, b) => b.y - a.y);

    for (const anchor of anchors) {
      const row = cells.filter((cell) => near(cell.y, anchor.y, 5));
      const numberAt = (minX, maxX) => row
        .filter((cell) => cell.x >= minX && cell.x < maxX && /^\d+$/.test(cell.str))
        .sort((a, b) => a.x - b.x)[0]?.str;
      const moneyAt = (minX, maxX) => row
        .filter((cell) => cell.x >= minX && cell.x < maxX && isMoney(cell.str))
        .sort((a, b) => a.x - b.x)[0]?.str;
      const ordered = integer(numberAt(50, 95));
      const shipped = integer(numberAt(95, 130));
      const backordered = integer(numberAt(130, 165));
      const costText = moneyAt(480, 530);
      const totalText = moneyAt(530, 575);
      const unitCost = parseAmount(costText);
      const lineTotal = parseAmount(totalText);
      const description = joinedCells(cells.filter((cell) => cell.x >= 240 && cell.x < 390
        && cell.y <= anchor.y + 15 && cell.y >= anchor.y - 23
        && !/free freight|customer service|products|resources/i.test(cell.str)));
      if (!ordered || shipped <= 0 || costText === undefined || totalText === undefined) continue;
      // Promotional catalog is not an inventory item; never receive it.
      if (unitCost === 0 && lineTotal === 0 && /catalog|^GIFT/i.test(description + ' ' + anchor.str)) continue;
      const color = /Black\/Black/i.test(description) ? 'Black/Black'
        : /Ultra White/i.test(description) ? 'Ultra White'
          : /\bWhite\b/i.test(description) ? 'White' : '';
      lines.push({
        supplier_line_key: anchor.str,
        supplier_sku: anchor.str,
        description,
        brand: 'JDS Industries',
        style: anchor.str,
        color,
        size: 'One Size',
        audience: '',
        ordered_quantity: shipped,
        source_ordered_quantity: ordered,
        shipped_quantity: shipped,
        backordered_quantity: backordered,
        unit_cost: unitCost,
        line_total: lineTotal,
        source_page: Number(page.pageNumber || 1),
      });
    }
  }
  return {
    supplier_key: 'jds_industries',
    supplier_name: 'JDS Industries',
    order_number: clean(orderNumber),
    po_number: clean(poNumber),
    order_date: clean(orderDate),
    document_type: 'proforma_receipt',
    lines,
  };
}

export function parseSupplierConfirmationPages(pages) {
  const allText = pages.flatMap(pageCells).map((cell) => cell.str).join(' ');
  let parsed;
  const isSsOrderConfirmation = /S&S Activewear/i.test(allText) && /Order Confirmation:\s*\d+/i.test(allText);
  const isSsInvoice = /S&S Activewear/i.test(allText)
    && /Invoice:\s*\d+/i.test(allText)
    && /Order:\s*\d+/i.test(allText);

  if (isSsOrderConfirmation || isSsInvoice) parsed = parseSsActivewear(pages);
  else if (/momentecbrands\.com|PO Box 14939/i.test(allText) && /ORDER CONFIRMATION/i.test(allText)) parsed = parseMomentec(pages);
  else if (/Proforma Receipt\s*-\s*DO NOT PAY/i.test(allText) && /Order Number:/i.test(allText) && /Order Details/i.test(allText)) parsed = parseJdsIndustries(pages);
  else throw new Error('This PDF is not a recognized S&S Activewear, Momentec, or JDS Industries supplier document.');

  if (!parsed.order_number) throw new Error('The supplier order number could not be read from this supplier document.');
  if (!parsed.lines.length) throw new Error('No receiving line items could be read from this supplier document.');
  const duplicateKeys = parsed.lines.filter((line, index, rows) => rows.findIndex((candidate) => candidate.supplier_line_key === line.supplier_line_key) !== index);
  if (duplicateKeys.length) throw new Error('The confirmation contains duplicate supplier line identifiers and needs review before import.');
  return {
    ...parsed,
    total_lines: parsed.lines.length,
    total_units: parsed.lines.reduce((sum, line) => sum + Number(line.ordered_quantity || 0), 0),
    subtotal: Number(parsed.lines.reduce((sum, line) => sum + Number(line.line_total || 0), 0).toFixed(2)),
  };
}

export function supplierSizeCandidates(size, audience = '') {
  const raw = clean(size).toUpperCase();
  if (!raw) return [];

  const base = raw === 'ONE SIZE' || raw === 'OSFA' ? 'OS' : raw;
  if (base === 'OS') return ['OS', 'ONE SIZE', 'OSFA'];

  const audiencePrefix = audience === 'youth'
    ? 'Y'
    : audience === 'womens'
      ? 'W'
      : audience === 'adult'
        ? 'A'
        : '';

  const audienceSpecific = audiencePrefix && !base.startsWith(audiencePrefix)
    ? `${audiencePrefix}${base}`
    : base;

  const candidates = audiencePrefix
    ? [audienceSpecific, raw, base]
    : [raw, base];

  return [...new Set(candidates.filter(Boolean))];
}

export function preferredSupplierLookup(rows, values) {
  for (const value of values || []) {
    const key = supplierMatchKey(value);
    if (!key) continue;
    const matches = (rows || []).filter((row) => (
      [row.name, row.code].some((candidate) => supplierMatchKey(candidate) === key)
    ));
    if (matches.length) return matches;
  }
  return [];
}

export function supplierIdentityConflictFields(blank = {}, suggested = {}, canonicalColorBySource = new Map()) {
  const conflicts = [];
  const blankColorId = String(blank.color_id || '');
  const canonicalBlankColorId = canonicalColorBySource.get(blankColorId) || blankColorId;

  const comparisons = [
    ['brand_id', String(blank.brand_id || ''), String(suggested.brand_id || '')],
    ['product_type_id', String(blank.product_type_id || ''), String(suggested.product_type_id || '')],
    ['color_id', canonicalBlankColorId, String(suggested.color_id || '')],
    ['size_id', String(blank.size_id || ''), String(suggested.size_id || '')],
  ];

  for (const [field, actual, expected] of comparisons) {
    if (expected && actual && actual !== expected) conflicts.push(field);
  }
  return conflicts;
}

export function supplierMatchKey(value) {
  return clean(value)
    .toLowerCase()
    .replace(/grey/g, 'gray')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '');
}
