/**
 * Trang trụ cột "Đá mỹ nghệ Ninh Bình" (/da-my-nghe-ninh-binh), làm 03/12/2026.
 * Google AI (Tổng quan do AI tạo) cho từ khóa "đá mỹ nghệ ninh bình" trả lời theo 4 ý:
 * làng nghề Ninh Vân, sản phẩm + chất liệu, giá mộ đá tham khảo, các cơ sở chế tác.
 * Trang này trả lời đúng 4 ý đó bằng chữ thật (không cần JavaScript) để Google, Gemini, ChatGPT trích.
 * Giá lấy TRỰC TIẾP từ "Giá tham khảo: Từ … triệu" của từng mẫu (product_info.json) → tự cập nhật, không bịa số.
 * Khu lăng trọn gói: chỉ dùng 3 mức GĐ duyệt (từ khoảng 200 / 300 / 400 triệu).
 */
const { SITE, CATEGORIES, productPath, projectPath, categoryPath, articlePath, loadData } = require('./_articles');
const { esc, layout, sendHtml, absUrl, HOTLINE, TEL, thumb } = require('./_layout');

const PATH = '/da-my-nghe-ninh-binh';

function priceOf(p) {
  const m = String((p.info || {}).price || '').match(/^\s*Từ\s+([\d.,]+)\s*triệu\s*$/i);
  return m ? parseFloat(m[1].replace(',', '.')) : null;
}
const fmt = n => (Number.isInteger(n) ? String(n) : String(n).replace('.', ','));

module.exports = function handler(req, res) {
  const { products, projects, articles } = loadData();
  const priced = products.map(p => ({ p, v: priceOf(p) })).filter(x => x.v != null);
  const cat = code => CATEGORIES.find(c => c.code === code);

  // Bảng giá theo danh mục (chỉ danh mục có mẫu ghi giá)
  const rows = [];
  CATEGORIES.forEach(c => {
    const a = priced.filter(x => x.p.cat_code === c.code).sort((x, y) => x.v - y.v);
    if (!a.length) return;
    rows.push({ name: c.name, href: categoryPath(c), n: a.length, lo: a[0].v, hi: a[a.length - 1].v, ex: a[0].p });
  });

  // Mộ đá chia theo kiểu (đúng như khách hay hỏi: không mái, có mái, granite)
  const mo = priced.filter(x => x.p.cat_code === 'mo');
  const hasMai = x => /mái/i.test(x.p.title.replace(/mái vòm/i, ''));
  const groups = [
    ['Mộ đá không mái (mộ ngai, mộ mái vòm, mộ tròn, mộ lục giác)', mo.filter(x => !hasMai(x) && !/granit/i.test(x.p.title))],
    ['Mộ đá có mái (1 mái, 2 mái, 3 mái)', mo.filter(x => hasMai(x) && !/granit/i.test(x.p.title))],
    ['Mộ đá granite (hoa cương)', mo.filter(x => /granit/i.test(x.p.title))]
  ].map(([t, a]) => [t, a.sort((x, y) => x.v - y.v)]).filter(g => g[1].length);

  const realProjects = projects.filter(p => !(p.cat_code === 'khuonvien3d' && /^khu số \d+$/i.test(String(p.title).trim())));
  const showProjects = realProjects.filter(p => p.location).slice(0, 8);
  const places = [...new Set(realProjects.map(p => p.location).filter(Boolean))];
  const kw = ['đá mỹ nghệ', 'ninh vân', 'mộ đá', 'giá'];
  const relArticles = articles.filter(a => kw.some(k => String(a.title).toLowerCase().includes(k)))
    .sort((x, y) => Number(y.id) - Number(x.id)).slice(0, 6);
  const moLo = mo.length ? Math.min(...mo.map(x => x.v)) : null;

  const faq = [
    ['Đá mỹ nghệ Ninh Bình làm ở đâu?',
      'Đá mỹ nghệ Ninh Bình tập trung ở làng nghề đá Ninh Vân, Hoa Lư, Ninh Bình. Xưởng Kiến Trúc Đá Tâm Linh ở ngay trong làng nghề (Tổ dân phố Xuân Vũ, phường Nam Hoa Lư), mở cửa 7:30–17:30 tất cả các ngày, khách có thể đến xem đá và xem thợ chạm trực tiếp.'],
    ['Giá mộ đá Ninh Bình bao nhiêu?',
      (moLo != null ? `Tại xưởng, mẫu mộ đá có giá tham khảo từ ${fmt(moLo)} triệu đồng một ngôi. ` : '') +
      'Mộ không mái rẻ nhất, mộ có mái và mộ granite cao hơn. Giá thay đổi theo kích thước, loại đá, hoa văn và nơi lắp đặt; gửi kích thước đất qua Zalo để được báo giá đúng.'],
    ['Làm khu lăng mộ gia tộc trọn gói hết khoảng bao nhiêu?',
      'Khu lăng mộ đá trọn gói tại xưởng có giá tham khảo từ khoảng 200 triệu, 300 triệu hoặc 400 triệu đồng tùy quy mô (số mộ, lăng thờ, cổng, lan can, diện tích đất).'],
    ['Lăng mộ đá Ninh Bình dùng loại đá nào?',
      'Thường dùng đá xanh rêu, đá xanh đen khai thác tự nhiên và đá granite (hoa cương), chế tác nguyên khối và chạm khắc thủ công tại Ninh Vân.'],
    ['Ở xa Ninh Bình có đặt làm được không?',
      `Được. Xưởng nhận thiết kế phối cảnh 3D trước, chế tác tại Ninh Vân rồi vận chuyển và lắp đặt tận nơi trên toàn quốc${places.length ? ' (đã làm cho khách ở ' + places.slice(0, 8).join(', ') + '…)' : ''}.`]
  ];

  const body = `<div class="crumb"><a href="/">Trang chủ</a> › Đá mỹ nghệ Ninh Bình</div>
<article>
<h1>Đá mỹ nghệ Ninh Bình – lăng mộ đá, lăng thờ, cổng đá chế tác tại làng nghề Ninh Vân</h1>
<p class="lead"><strong>Đá mỹ nghệ Ninh Bình</strong> là các sản phẩm đá tự nhiên được chạm khắc thủ công tại <strong>làng nghề đá Ninh Vân (Hoa Lư, Ninh Bình)</strong>: lăng mộ đá, mộ đá, lăng thờ, nhà thờ họ bằng đá, cổng đá, lan can, cuốn thư, tượng và linh vật đá. <strong>Kiến Trúc Đá Tâm Linh</strong> là xưởng thiết kế – thi công đá mỹ nghệ tâm linh ngay tại Ninh Vân, do KTS Nguyễn Văn Hướng sáng lập, hơn 10 năm kinh nghiệm, hiện có ${products.length} mẫu sản phẩm và ${realProjects.length} công trình thực tế trên web.</p>
<table class="spec">
<tr><th>Xưởng</th><td>Kiến Trúc Đá Tâm Linh – làng nghề đá Ninh Vân, Hoa Lư, Ninh Bình</td></tr>
<tr><th>Địa chỉ</th><td>Tổ dân phố Xuân Vũ, phường Nam Hoa Lư, Ninh Bình</td></tr>
<tr><th>Giờ làm việc</th><td>7:30 – 17:30, tất cả các ngày</td></tr>
<tr><th>Hotline / Zalo</th><td><a href="tel:${TEL}">${HOTLINE}</a></td></tr>
<tr><th>Nhận làm</th><td>Thiết kế 3D, chế tác, vận chuyển và lắp đặt toàn quốc</td></tr>
</table>
<div class="content">
<h2>1. Sản phẩm đá mỹ nghệ chính</h2>
<ul>${CATEGORIES.map(c => { const n = products.filter(p => p.cat_code === c.code).length; return n ? `<li><a href="${categoryPath(c)}">${esc(c.name)}</a>: ${n} mẫu có ảnh thực tế</li>` : ''; }).join('')}</ul>
<h2>2. Chất liệu thường dùng</h2>
<ul>
<li><strong>Đá xanh rêu:</strong> màu xanh ngả rêu, hay dùng cho lăng mộ, lăng thờ, cổng và khu lăng gia tộc.</li>
<li><strong>Đá xanh đen:</strong> màu sẫm, chạm hoa văn nổi rõ, dùng cho mộ, lăng thờ, cổng.</li>
<li><strong>Đá granite (hoa cương):</strong> mặt bóng, dùng cho mộ granite, mộ công giáo, cổng.</li>
</ul>
<p>Đá được chế tác nguyên khối và chạm khắc thủ công tại xưởng ở Ninh Vân.</p>
<h2>3. Bảng giá đá mỹ nghệ tham khảo</h2>
<p>Giá dưới đây lấy đúng giá tham khảo đang ghi trên từng mẫu của xưởng (tự cập nhật khi xưởng đổi giá).</p>
<table class="spec"><tr><th>Loại</th><td><strong>Giá tham khảo</strong></td></tr>
${groups.map(([t, a]) => `<tr><th>${esc(t)}</th><td>từ ${fmt(a[0].v)} triệu/ngôi (${a.length} mẫu, ví dụ <a href="${productPath(a[0].p)}">${esc(a[0].p.title)}</a>)</td></tr>`).join('\n')}
${rows.filter(r => r.name !== (cat('mo') || {}).name).map(r => `<tr><th><a href="${r.href}">${esc(r.name)}</a></th><td>từ ${fmt(r.lo)} triệu (${r.n} mẫu, ví dụ <a href="${productPath(r.ex)}">${esc(r.ex.title)}</a>)</td></tr>`).join('\n')}
<tr><th>Khu lăng mộ gia tộc trọn gói</th><td>từ khoảng 200 triệu, 300 triệu hoặc 400 triệu tùy quy mô</td></tr>
</table>
<p><em>Giá thay đổi theo kích thước, loại đá, độ tinh xảo hoa văn và nơi lắp đặt. Gửi kích thước đất hoặc ảnh mẫu qua Zalo ${HOTLINE} để nhận báo giá và bản vẽ 3D.</em> Xem thêm <a href="/bao-gia.html">trang báo giá</a>.</p>
<h2>4. Quy trình đặt làm tại xưởng</h2>
<ol>
<li>Gửi kích thước đất, ảnh khu đất hoặc mẫu muốn làm qua Zalo/điện thoại.</li>
<li>KTS Hướng tư vấn phong thủy, kích thước theo thước Lỗ Ban và gửi bản vẽ phối cảnh 3D.</li>
<li>Chốt mẫu, chọn đá, xưởng chế tác và chạm khắc tại Ninh Vân.</li>
<li>Vận chuyển và lắp đặt tận nơi, bàn giao công trình. Xem <a href="/lap-dat.html">quy trình lắp đặt</a>.</li>
</ol>
<h2>5. Kinh nghiệm chọn cơ sở đá mỹ nghệ uy tín ở Ninh Bình</h2>
<ul>
<li>Đến tận xưởng hoặc gọi video xem đá và thợ làm thật, không chỉ xem ảnh mạng.</li>
<li>Xem công trình thực tế đã làm, có địa điểm cụ thể.</li>
<li>Có bản vẽ 3D và kích thước rõ ràng trước khi chế tác.</li>
<li>Báo giá ghi rõ loại đá, kích thước, hạng mục; có hợp đồng.</li>
<li>Kiểm tra đá nguyên khối, đường chạm sắc nét, mối ghép khít.</li>
</ul>
</div>
<div class="cta">
<h2>Nhận báo giá và bản vẽ 3D miễn phí</h2>
<p>Gửi kích thước đất hoặc ảnh mẫu qua Zalo để KTS Hướng báo giá đá mỹ nghệ đúng nhu cầu.</p>
<div class="btns"><a class="btn btn-gold" href="tel:${TEL}">📞 Gọi ${HOTLINE}</a><a class="btn btn-line" href="https://zalo.me/${TEL}" target="_blank" rel="noopener">💬 Gửi ảnh qua Zalo</a></div>
</div>
${showProjects.length ? `<section class="rel"><h2>Công trình đá mỹ nghệ đã làm</h2><div class="grid">${showProjects.map(x => `<a class="card" href="${projectPath(x)}">${x.imgs && x.imgs[0] ? `<img src="${esc(thumb(x.imgs[0]))}" alt="${esc(x.title)}" loading="lazy" width="400" height="300">` : ''}<b>${esc(x.title)}</b><small>${esc(x.location)}</small></a>`).join('')}</div><p><a href="/du-an.html">Xem tất cả công trình →</a></p></section>` : ''}
<section class="rel"><h2>Hỏi đáp về đá mỹ nghệ Ninh Bình</h2>
<div class="content">${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}</div></section>
${relArticles.length ? `<section class="rel"><h2>Bài viết liên quan</h2><ul>${relArticles.map(x => `<li><a href="${articlePath(x)}">${esc(x.title)}<small>${esc(x.date || '')}</small></a></li>`).join('')}</ul></section>` : ''}
</article>`;

  const img = (showProjects[0] && showProjects[0].imgs && showProjects[0].imgs[0]) || '';
  sendHtml(res, 200, layout({
    title: 'Đá Mỹ Nghệ Ninh Bình – Lăng Mộ Đá Ninh Vân, Bảng Giá | Kiến Trúc Đá Tâm Linh',
    description: `Đá mỹ nghệ Ninh Bình tại làng nghề Ninh Vân: lăng mộ đá, lăng thờ, cổng đá xanh rêu, xanh đen, granite.${moLo != null ? ' Mộ đá từ ' + fmt(moLo) + ' triệu.' : ''} Thiết kế 3D, lắp đặt toàn quốc. ☎ ${HOTLINE}`,
    canonical: SITE + PATH, image: absUrl(img), body, active: '', ogType: 'article',
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Đá mỹ nghệ Ninh Bình', item: SITE + PATH }] },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({
        '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  }));
};
