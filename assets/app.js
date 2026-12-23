/* Shared rendering helpers */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);

  const groupClass = g => ({ 'หลัก': 'core', 'สนับสนุน': 'support', 'บริหาร': 'mgmt' }[g] || 'gray');
  const lvl = n => `<span class="lvl" title="ระดับ ${n}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const codes = s => esc(s).split(/,\s*/).filter(Boolean).map(c => /^[A-Z]{1,2}\d{2}$/.test(c.trim()) ? `<code>${c.trim()}</code>` : c).join(' ');

  const STATUS = { 'ใช้งาน': 'core', 'รอทดแทน': 'amber', 'วางแผน': 'mgmt', 'กำลังพัฒนา': 'support', 'ยกเลิกแล้ว': 'gray' };
  const SEC = { 'มีครบ': 'core', 'มีบางส่วน': 'amber', 'ยังไม่มี': 'red' };
  const PRI = { 'สูง': 'red', 'กลาง': 'amber', 'ต่ำ': 'gray' };
  const COND = { 'ดี': 'core', 'พอใช้': 'amber', 'ควรทดแทน': 'red' };
  const TIME = { Invest: 'core', Migrate: 'amber', Tolerate: 'support', Eliminate: 'red' };
  const badge = (txt, map) => `<span class="badge ${(map && map[txt]) || 'gray'}">${esc(txt)}</span>`;

  /** table(cols, rows) — cols: [header, fn(row)->html] */
  function table(cols, rows) {
    return `<div class="tbl-wrap"><table><thead><tr>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  window.UI = { esc, $, groupClass, lvl, codes, badge, table, STATUS, SEC, PRI, COND, TIME };
})();
