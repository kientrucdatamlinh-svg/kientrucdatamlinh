/**
 * Trang "Sơ đồ trang" (/so-do-trang): danh sách liên kết thật (HTML, không cần JavaScript) tới MỌI danh mục,
 * sản phẩm, công trình và bài viết. Giúp Google, Bing, ChatGPT, Gemini… tìm thấy hết các trang
 * (các trang danh sách cũ hiện bằng JavaScript nên nhiều bot không đọc được). Tự cập nhật theo dữ liệu.
 */
const { SITE, CATEGORIES, articlePath, productPath, projectPath, categoryPath, loadData } = require('./_articles');
const { esc, layout, sendHtml, absUrl } = require('./_layout');

const MAIN = [['/', 'Trang chủ'], ['/da-my-nghe-ninh-binh', 'Đá mỹ nghệ Ninh Bình – giá, chất liệu, quy trình'], ['/san-pham.html', 'Sản phẩm'], ['/du-an.html', 'Dự án đã làm'], ['/cong-trinh-da-thi-cong', 'Công trình đã thi công theo năm'], ['/bao-gia.html', 'Báo giá'],
  ['/phong-thuy.html', 'Phong thủy'], ['/lap-dat.html', 'Lắp đặt'], ['/tin-tuc.html', 'Tin tức'], ['/gioi-thieu.html', 'Giới thiệu'], ['/lien-he.html', 'Liên hệ']];

module.exports = function handler(req, res) {
  const { articles, products, projects } = loadData();
  const list = items => `<ul>${items.map(([h, t]) => `<li><a href="${esc(h)}">${esc(t)}</a></li>`).join('')}</ul>`;
  const realProjects = projects.filter(p => !(p.cat_code === 'khuonvien3d' && /^khu số \d+$/i.test(String(p.title).trim())));
  const byCat = CATEGORIES.map(c => {
    const ps = products.filter(p => p.cat_code === c.code);
    return ps.length ? `<h3><a href="${categoryPath(c)}">${esc(c.name)}</a> (${ps.length} mẫu)</h3>${list(ps.map(p => [productPath(p), p.title]))}` : '';
  }).join('');
  const arts = articles.slice().sort((a, b) => Number(b.id) - Number(a.id));
  const body = `<div class="crumb"><a href="/">Trang chủ</a> › Sơ đồ trang</div>
<h1>Sơ đồ trang Kiến Trúc Đá Tâm Linh</h1>
<p class="lead">Toàn bộ các trang trên website: ${products.length} mẫu sản phẩm, ${realProjects.length} công trình thực tế và ${arts.length} bài viết về lăng mộ đá, nhà thờ họ bằng đá của xưởng tại làng nghề Ninh Vân, Hoa Lư, Ninh Bình.</p>
<div class="content">
<h2>Trang chính</h2>${list(MAIN)}
<h2>Danh mục sản phẩm</h2>${list(CATEGORIES.map(c => [categoryPath(c), c.name]))}
<h2>Sản phẩm theo danh mục</h2>${byCat}
<h2>Công trình đã làm</h2>${list(realProjects.map(p => [projectPath(p), p.title + (p.location ? ' – ' + p.location : '')]))}
<h2>Bài viết</h2>${list(arts.map(a => [articlePath(a), a.title]))}
</div>`;
  sendHtml(res, 200, layout({
    title: 'Sơ đồ trang – Tất cả sản phẩm, công trình, bài viết | Kiến Trúc Đá Tâm Linh',
    description: `Danh sách đầy đủ ${products.length} mẫu lăng mộ đá, nhà thờ họ, cổng đá, ${realProjects.length} công trình thực tế và ${arts.length} bài viết của xưởng Kiến Trúc Đá Tâm Linh, Ninh Vân, Ninh Bình.`,
    canonical: SITE + '/so-do-trang', image: absUrl(''), body, active: '', ogType: 'website',
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Sơ đồ trang', item: SITE + '/so-do-trang' }] }]
  }));
};
