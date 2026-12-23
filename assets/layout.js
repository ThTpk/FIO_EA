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
    <a class="brand" href="index.html"><span class="logo">EA</span>
      <span>Enterprise Architecture Example<small>กรณีศึกษา องค์การอุตสาหกรรมป่าไม้ · ไม่ใช่เว็บไซต์ทางการ</small></span></a>
    <nav class="nav">${nav}</nav></div>`;
  document.body.prepend(header);
  const bar = document.createElement('div');
  bar.className = 'disclaimer';
  bar.setAttribute('role', 'note');
  bar.innerHTML = '<b>เว็บไซต์กรณีศึกษาเพื่อการศึกษา — ไม่ใช่เว็บไซต์ทางการขององค์การอุตสาหกรรมป่าไม้ (อ.อ.ป.)</b> · ไม่มีการเก็บข้อมูลส่วนบุคคล ไม่มีการล็อกอินหรือชำระเงิน · ข้อมูลรวบรวมจากเอกสารเผยแพร่สาธารณะ';
  document.body.prepend(bar);

  const footer = document.createElement('footer');
  footer.innerHTML = `เว็บไซต์กรณีศึกษา จัดทำเพื่อการศึกษา ไม่ใช่เว็บไซต์ทางการของ อ.อ.ป. · หลักสูตรสถาปัตยกรรมองค์กร (Enterprise Architecture) · ข้อมูลรวบรวมจากแหล่งสาธารณะ ณ ธันวาคม 2569
    <br>ข้อมูลที่ระบุว่า “ร่าง/สันนิษฐาน” ต้องยืนยันกับคณะทำงาน EA ของ อ.อ.ป. ก่อนใช้งานจริง ·
    <a href="https://github.com/ThTpk/FIO_EA" target="_blank" rel="noopener">GitHub</a>`;
  document.body.appendChild(footer);
})();
