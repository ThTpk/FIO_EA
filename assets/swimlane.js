/* Swim-lane diagram renderer (SVG + foreignObject for Thai text wrapping)
 * spec = {
 *   id, title, lanes:[{key,label}],
 *   nodes:[{id, lane, col, text, type:'start'|'task'|'decision'|'end'|'system'|'doc', sys?}],
 *   edges:[{from,to,label?}]
 * }
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const LANE_HEAD = 150, COL_W = 176, LANE_H = 116, NODE_W = 140, NODE_H = 58, PAD_R = 24;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function htmlText(parent, x, y, w, h, text, cls) {
    const fo = el('foreignObject', { x, y, width: w, height: h }, parent);
    const div = document.createElement('div');
    div.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    div.className = 'sl-text ' + (cls || '');
    div.textContent = text;
    fo.appendChild(div);
    return fo;
  }

  function render(spec, host) {
    const lanes = spec.lanes;
    const laneIdx = {}; lanes.forEach((l, i) => (laneIdx[l.key] = i));
    const maxCol = Math.max(...spec.nodes.map(n => n.col));
    const W = LANE_HEAD + (maxCol + 1) * COL_W + PAD_R;
    const H = lanes.length * LANE_H;

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'swimlane', role: 'img', 'aria-label': spec.title || 'Swim lane' });
    const defs = el('defs', {}, svg);
    const mk = el('marker', { id: 'arr-' + spec.id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', class: 'sl-arrowhead' }, mk);

    // lanes
    lanes.forEach((l, i) => {
      const y = i * LANE_H;
      el('rect', { x: 0, y, width: W, height: LANE_H, class: 'sl-lane ' + (i % 2 ? 'odd' : 'even') }, svg);
      el('rect', { x: 0, y, width: LANE_HEAD, height: LANE_H, class: 'sl-lanehead' }, svg);
      htmlText(svg, 8, y + 6, LANE_HEAD - 16, LANE_H - 12, l.label, 'sl-lanelabel');
      el('line', { x1: 0, y1: y + LANE_H, x2: W, y2: y + LANE_H, class: 'sl-lanesep' }, svg);
    });

    const pos = {};
    spec.nodes.forEach(n => {
      const li = laneIdx[n.lane];
      if (li === undefined) throw new Error('Unknown lane ' + n.lane + ' in ' + spec.id);
      const cx = LANE_HEAD + n.col * COL_W + COL_W / 2;
      const cy = li * LANE_H + LANE_H / 2;
      const w = n.type === 'decision' ? 120 : (n.type === 'start' || n.type === 'end') ? 118 : NODE_W;
      const h = n.type === 'decision' ? 76 : (n.type === 'start' || n.type === 'end') ? 44 : NODE_H;
      pos[n.id] = { cx, cy, w, h, li, col: n.col, n };
    });

    // edges first (under nodes)
    const edgeG = el('g', { class: 'sl-edges' }, svg);
    spec.edges.forEach(e => {
      const a = pos[e.from], b = pos[e.to];
      if (!a || !b) throw new Error('Bad edge ' + e.from + '->' + e.to + ' in ' + spec.id);
      let d, lx, ly;
      if (a.li === b.li && b.col > a.col) {
        d = `M${a.cx + a.w / 2},${a.cy} L${b.cx - b.w / 2},${b.cy}`;
        lx = (a.cx + a.w / 2 + b.cx - b.w / 2) / 2; ly = a.cy - 8;
      } else if (b.col === a.col) {
        const down = b.li > a.li;
        const y1 = a.cy + (down ? a.h / 2 : -a.h / 2), y2 = b.cy + (down ? -b.h / 2 : b.h / 2);
        d = `M${a.cx},${y1} L${b.cx},${y2}`;
        lx = a.cx + 6; ly = (y1 + y2) / 2;
      } else if (b.col > a.col) {
        const x1 = a.cx + a.w / 2, xm = a.cx + COL_W / 2, x2 = b.cx - b.w / 2;
        d = `M${x1},${a.cy} L${xm},${a.cy} L${xm},${b.cy} L${x2},${b.cy}`;
        lx = xm + 6; ly = (a.cy + b.cy) / 2;
      } else { // loop back
        const yb = Math.max(a.li, b.li) * LANE_H + LANE_H - 10;
        d = `M${a.cx},${a.cy + a.h / 2} L${a.cx},${yb} L${b.cx},${yb} L${b.cx},${b.cy + b.h / 2}`;
        lx = (a.cx + b.cx) / 2; ly = yb - 6;
      }
      el('path', { d, class: 'sl-edge' + (e.dashed ? ' dashed' : ''), 'marker-end': `url(#arr-${spec.id})` }, edgeG);
      if (e.label) {
        const t = el('text', { x: lx, y: ly, class: 'sl-edgelabel' }, edgeG);
        t.textContent = e.label;
      }
    });

    // nodes
    spec.nodes.forEach(n => {
      const p = pos[n.id];
      const g = el('g', { class: 'sl-node sl-' + (n.type || 'task'), tabindex: 0 }, svg);
      const x = p.cx - p.w / 2, y = p.cy - p.h / 2;
      if (n.type === 'decision') {
        el('polygon', { points: `${p.cx},${y} ${x + p.w},${p.cy} ${p.cx},${y + p.h} ${x},${p.cy}` }, g);
        htmlText(g, x + 18, y + 14, p.w - 36, p.h - 28, n.text);
      } else if (n.type === 'start' || n.type === 'end') {
        el('rect', { x, y, width: p.w, height: p.h, rx: p.h / 2 }, g);
        htmlText(g, x + 6, y + 2, p.w - 12, p.h - 4, n.text);
      } else if (n.type === 'doc') {
        el('path', { d: `M${x},${y} h${p.w} v${p.h - 8} q-${p.w / 4},12 -${p.w / 2},0 t-${p.w / 2},0 z` }, g);
        htmlText(g, x + 6, y + 2, p.w - 12, p.h - 10, n.text);
      } else {
        el('rect', { x, y, width: p.w, height: p.h, rx: 8 }, g);
        htmlText(g, x + 6, y + 2, p.w - 12, p.h - 4, n.text);
      }
      if (n.sys) {
        const bw = Math.min(p.w - 10, 14 + n.sys.length * 6.4);
        el('rect', { x: p.cx - bw / 2, y: y + p.h - 7, width: bw, height: 15, rx: 7.5, class: 'sl-sysbadge' }, g);
        const t = el('text', { x: p.cx, y: y + p.h + 4, class: 'sl-systext' }, g);
        t.textContent = n.sys;
      }
      const title = el('title', {}, g); title.textContent = n.text + (n.sys ? ' — ระบบ: ' + n.sys : '');
    });

    host.innerHTML = '';
    host.appendChild(svg);
    return svg;
  }

  window.Swimlane = { render };
})();
