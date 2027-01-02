/**
 * KIẾN TRÚC ĐÁ TÂM LINH - Trang "Công trình đã thi công" theo năm 2021–2026 (/cong-trinh-da-thi-cong).
 * Dữ liệu: cong_trinh_theo_nam.json (năm → danh sách công trình). Năm 2026 lấy thêm công trình thật ở trang Dự án.
 * Năm chưa có công trình thì ẩn; công trình chưa có ảnh hiện dạng thẻ chữ gọn (không ô ảnh trống).
 * Khi mới có mỗi năm 2026 (trùng trang Dự án) thì để noindex, có thêm năm khác sẽ tự cho Google lập chỉ mục.
 */
const fs = require('fs');
const path = require('path');
const { SITE, projectPath, loadData } = require('./_articles');
const { esc, layout, sendHtml, absUrl, imgSrc, thumb } = require('./_layout');

const PATH = '/cong-trinh-da-thi-cong';

function loadYears() {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'cong_trinh_theo_nam.json'), 'utf8')) || {}; } catch (e) {
    console.error('Không đọc được cong_trinh_theo_nam.json', e);
  }
  const { projects } = loadData();
  const real = projects.filter(p => p.cat_code !== 'khuonvien3d');
  const years = (Array.isArray(data.nam) ? data.nam : []).map(y => {
    const own = (Array.isArray(y.cong_trinh) ? y.cong_trinh : []).filter(c => c && c.ten).map(c => ({
      ten: String(c.ten), dia_diem: c.dia_diem || '', hang_muc: c.hang_muc || '', chat_lieu: c.chat_lieu || '',
      mo_ta: c.mo_ta || '', anh: (Array.isArray(c.anh) ? c.anh : []).filter(Boolean), link: c.link || ''
    }));
    const fromProjects = y.lay_tu_du_an ? real.map(p => ({
      ten: p.title, dia_diem: '', hang_muc: p.cat_code === 'nhatho' ? 'Nhà thờ họ, nhà thờ tư gia' : 'Khu lăng mộ đá',
      chat_lieu: '', mo_ta: '', anh: p.imgs.filter(Boolean).slice(0, 1), link: projectPath(p)
    })) : [];
    return { nam: Number(y.nam), items: fromProjects.concat(own) };
  }).filter(y => y.nam && y.items.length).sort((a, b) => b.nam - a.nam);
  return years;
}

function card(c) {
  const sub = [c.hang_muc, c.chat_lieu, c.dia_diem].filter(Boolean).map(esc).join(' · ');
  const img = c.anh.length ? `<img src="${esc(thumb(c.anh[0]))}" alt="${esc(c.ten)}" loading="lazy" width="400" height="300">` : '';
  const inner = `${img}<b>${esc(c.ten)}</b>${sub ? `<small>${sub}</small>` : ''}${c.mo_ta ? `<small class="ds">${esc(c.mo_ta)}</small>` : ''}${c.anh.length > 1 ? `<small class="n">${c.anh.length} ảnh</small>` : ''}`;
  const cls = 'card' + (img ? '' : ' txt');
  return c.link ? `<a class="${cls}" href="${esc(c.link)}">${inner}</a>` : `<div class="${cls}">${inner}</div>`;
}

module.exports = function handler(req, res) {
  const years = loadYears();
  const total = years.reduce((s, y) => s + y.items.length, 0);
  const span = years.length ? (years.length > 1 ? `${years[years.length - 1].nam}–${years[0].nam}` : `năm ${years[0].nam}`) : '';
  const onlyCurrent = years.length <= 1;
  const css = `<style>.yr{scroll-margin-top:80px}.yr h2{font-family:Lora,Georgia,serif;color:var(--gold-light);font-size:1.45rem;margin:34px 0 4px;display:flex;align-items:baseline;gap:12px;border-bottom:1px solid rgba(197,160,89,.25);padding-bottom:8px}
.yr h2 small{font-family:Roboto,sans-serif;font-size:.9rem;color:var(--gray);font-weight:400}
.card.txt{padding:4px 0 2px;border-left:3px solid var(--gold)}.card .ds{color:var(--silver);font-size:.9rem}.card .n{color:var(--gold-light);font-size:.82rem}</style>`;
  const body = `${css}<div class="crumb"><a href="/">Trang chủ</a> › <a href="/du-an.html">Công trình</a> › Đã thi công theo năm</div>
<h1>Công trình đã thi công ${esc(span)}</h1>
<p class="lead">Danh sách các công trình, hạng mục đá tâm linh xưởng Kiến Trúc Đá Tâm Linh (làng nghề Ninh Vân, Hoa Lư, Ninh Bình) đã thi công, xếp theo từng năm: khu lăng mộ đá, lăng thờ, nhà thờ họ, cổng, lan can, cuốn thư đá.${onlyCurrent ? ' Danh sách các năm trước đang được cập nhật.' : ''}</p>
${years.length > 1 ? `<nav class="chips" aria-label="Chọn năm">${years.map(y => `<a href="#nam-${y.nam}">Năm ${y.nam} (${y.items.length})</a>`).join('')}</nav>` : ''}
${years.map(y => `<section class="yr" id="nam-${y.nam}"><h2>Năm ${y.nam} <small>${y.items.length} công trình</small></h2>
<div class="grid">${y.items.map(card).join('')}</div></section>`).join('\n')}
<section class="cta">
<h2>Muốn làm công trình tương tự?</h2>
<p>Gửi kích thước đất và vài ảnh hiện trạng qua Zalo. KTS Nguyễn Văn Hướng tư vấn, gửi bản vẽ 3D và báo giá trọn gói, xưởng vận chuyển lắp đặt tận nơi.</p>
<div class="btns"><a class="btn btn-gold" href="tel:0397247333">📞 Gọi 0397.247.333</a><a class="btn btn-line" href="https://zalo.me/0397247333" target="_blank" rel="noopener">💬 Nhắn Zalo</a></div>
</section>
<a class="back" href="/du-an.html">← Xem trang Dự án</a>`;
  const first = years[0] && years[0].items.find(c => c.anh.length);
  sendHtml(res, 200, layout({
    title: `Công trình đã thi công ${span} – Lăng mộ đá, nhà thờ họ | Kiến Trúc Đá Tâm Linh`,
    description: `${total} công trình khu lăng mộ đá, nhà thờ họ bằng đá xưởng Kiến Trúc Đá Tâm Linh đã thi công ${span}, xếp theo từng năm. Xưởng tại Ninh Vân, Hoa Lư, Ninh Bình.`,
    canonical: SITE + PATH, image: absUrl(first ? first.anh[0] : ''), body, active: PATH, ogType: 'website', wide: true,
    noindex: onlyCurrent,
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Công trình', item: SITE + '/du-an.html' },
      { '@type': 'ListItem', position: 3, name: 'Đã thi công theo năm', item: SITE + PATH }] }]
  }));
};
module.exports.loadYears = loadYears;
