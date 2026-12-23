/* Shared header / footer */
(function () {
  const pages = [
    ['index.html', 'ภาพรวม EA'],
    ['business.html', 'Business'],
    ['data.html', 'Data'],
    ['application.html', 'Application'],
    ['technology.html', 'Technology'],
    ['roadmap.html', 'Security & Roadmap'],
  ];
  const here = (location.pathname.split('/').pop() || 'index.html');
  const nav = pages.map(([h, t]) => `<a href="${h}" class="${h === here ? 'active' : ''}">${t}</a>`).join('');
  const header = document.createElement('header');
  header.className = 'topbar';
  header.innerHTML = `<div class="inner">
    <a class="brand" href="index.html"><span class="logo">🌳</span>
      <span>FIO Enterprise Architecture<small>องค์การอุตสาหกรรมป่าไม้ (อ.อ.ป.)</small></span></a>
    <nav class="nav">${nav}</nav></div>`;
  document.body.prepend(header);

  const footer = document.createElement('footer');
  footer.innerHTML = `จัดทำเพื่อการศึกษา · หลักสูตรสถาปัตยกรรมองค์กร (Enterprise Architecture) · ข้อมูลรวบรวมจากแหล่งสาธารณะ ณ ธันวาคม 2569
    <br>ข้อมูลที่ระบุว่า “ร่าง/สันนิษฐาน” ต้องยืนยันกับคณะทำงาน EA ของ อ.อ.ป. ก่อนใช้งานจริง ·
    <a href="https://www.fio.co.th" target="_blank" rel="noopener">fio.co.th</a> ·
    <a href="https://github.com/ThTpk/FIO_EA" target="_blank" rel="noopener">GitHub</a>`;
  document.body.appendChild(footer);
})();
