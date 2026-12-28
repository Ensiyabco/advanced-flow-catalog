#!/usr/bin/env node
// يبني صفحات ثابتة لكل منتج ولكل قسم من بيانات Supabase، عشان قوقل يقدر يقرأها.
// التشغيل: node tools/build-static-pages.mjs            (يقرأ من Supabase)
//          node tools/build-static-pages.mjs data.json  (يقرأ من ملف، للتجربة)
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://ensiyabco.com';
const SUPABASE_URL = 'https://gexufsqafnswqesqdoqu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_xBb23C8kurdhy3dejCiNvA_bxoU-kYW';
const WHATSAPP = '966509696204';
const BRAND = 'الأنسياب المتقدم';
const OG_DEFAULT = `${SITE}/assets/images/og-ensiyabco.jpg`;
const TODAY = new Date().toISOString().slice(0, 10);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => String(s || '').trim()
  .replace(/[ً-ٰٟ]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'qism';
// الشعار العام مو صورة منتج حقيقية
const isPlaceholder = url => !url || /placeholder/i.test(url) || /\/assets\/images\/logo\.webp$/.test(url) || url.startsWith('file:');
// واتساب (وبعض برامج المعاينة) ما يعرض صور og:image من نوع webp بشكل موثوق،
// فنمرر صور المنتجات (webp) عبر محول مجاني يطلعها jpg بمقاس 1200×630 المعتمد لمعاينات المشاركة.
// الصفحة نفسها تستمر تعرض صورة المنتج الأصلية webp، هذا فقط لوسم og:image.
function shareImage(url) {
  if (!url || !/\.webp(\?.*)?$/i.test(url)) return url;
  const bare = url.replace(/^https?:\/\//, '');
  return `https://wsrv.nl/?url=${encodeURIComponent(bare)}&output=jpg&w=1200&h=630&fit=cover&q=85`;
}
const cleanName = p => String(p.sourceName || p.name || '').replace(/\s+—\s+[A-Z0-9-]+$/i, '').trim();
const code = p => p.salesCode || p.sku || p.itemNumber || '';

async function loadData() {
  const file = process.argv[2];
  if (file) return JSON.parse(await readFile(file, 'utf8'));
  const res = await fetch(`${SUPABASE_URL}/rest/v1/catalog_state?id=eq.main&select=categories,products,store_settings,updated_at`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  const [row] = await res.json();
  if (!row) throw new Error('catalog_state main row not found');
  return row;
}

function layout({ title, description, canonical, ogImage, body, jsonLd, depth }) {
  const up = '../'.repeat(depth);
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${BRAND}">
  <meta property="og:locale" content="ar_SA">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${esc(shareImage(ogImage) || OG_DEFAULT)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${esc(shareImage(ogImage) || OG_DEFAULT)}">
  <link rel="icon" href="${up}assets/images/logo-sm.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${up}assets/static-pages.css?v=2">
  <script src="${up}assets/static-order.js?v=1" defer></script>
  ${jsonLd.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n  ')}
  <script>
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSurveysLoaded onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    posthog.init('phc_AaE2QzbzKSczPvKR2akjFUDRDUmDMZs5Jt2U2sYLvYKu',{api_host:'https://us.i.posthog.com', person_profiles: 'identified_only'})
  </script>
</head>
<body>
  <header class="sp-header">
    <a class="sp-brand" href="${up}"><img src="${up}assets/images/logo-sm.webp" alt="شعار ${BRAND}" width="44" height="45"><span><strong>${BRAND}</strong><small>أدوات ولوازم الغاز بالجملة</small></span></a>
    <nav class="sp-nav" aria-label="القائمة">
      <a href="${up}">الرئيسية</a><a href="${up}c/">الأقسام</a><a href="${up}products.html">الكتالوج</a><a href="${up}contact.html">تواصل</a>
    </nav>
  </header>
  <main class="sp-main">
${body}
  </main>
  <footer class="sp-footer">
    <p><strong>مؤسسة ${BRAND}</strong> — جدة، حي الواحة · <a href="https://wa.me/${WHATSAPP}">واتساب 050 969 6204</a> · الدوام من 8 صباحًا إلى 10 مساءً</p>
    <p>جميع الحقوق محفوظة © ${new Date().getFullYear()}</p>
  </footer>
</body>
</html>
`;
}

function card(p, depth, hasPage) {
  const up = '../'.repeat(depth);
  const img = (p.images || []).find(u => !isPlaceholder(u));
  const href = hasPage ? `${up}p/${p.id}/` : `${up}products.html?product=${p.id}`;
  return `<li class="sp-card"><a href="${href}">${img
    ? `<img src="${esc(img)}" alt="${esc(cleanName(p))}" loading="lazy" width="300" height="300">`
    : `<span class="sp-noimg">${esc(cleanName(p).slice(0, 1))}</span>`}<span class="sp-card-name">${esc(cleanName(p))}</span>${code(p) ? `<span class="sp-code">${esc(code(p))}</span>` : ''}</a></li>`;
}

function waLink(text) { return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`; }

function breadcrumbLd(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) };
}

async function writePage(rel, html) {
  const out = path.join(ROOT, rel, 'index.html');
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, html);
}

async function main() {
  const data = await loadData();
  const settings = data.store_settings || {};
  const subMeta = settings._subCategoryMeta || data.subMeta || {};
  const cats = (data.categories || []).filter(c => c && c.name && !c.adminOnly)
    .sort((a, b) => (a.order ?? 500) - (b.order ?? 500));
  const catNames = new Set(cats.map(c => c.name));
  // المنتج الموقوف طلبه مؤقتًا ما يظهر للزبون، فما نسوي له صفحة ولا نعرضه في الأقسام.
  const products = (data.products || []).filter(p => p && p.id != null && catNames.has(p.mainCat) && p.orderEnabled !== false);
  const withPage = new Set(products.filter(p => (p.images || []).some(u => !isPlaceholder(u))).map(p => String(p.id)));
  const catSlug = new Map(cats.map(c => [c.name, slug(c.name)]));

  await rm(path.join(ROOT, 'p'), { recursive: true, force: true });
  await rm(path.join(ROOT, 'c'), { recursive: true, force: true });
  const urls = [];

  // صفحات المنتجات
  for (const p of products) {
    if (!withPage.has(String(p.id))) continue;
    const name = cleanName(p);
    const imgs = (p.images || []).filter(u => !isPlaceholder(u)).slice(0, 6);
    const cs = catSlug.get(p.mainCat);
    const canonical = `${SITE}/p/${p.id}/`;
    const related = products.filter(x => x.subCat === p.subCat && x.id !== p.id).slice(0, 8);
    const desc = `${name}${code(p) ? ` (كود ${code(p)})` : ''} من قسم ${p.subCat || p.mainCat} — بالجملة من مؤسسة ${BRAND} في جدة. السعر عند التواصل عبر واتساب.`;
    // لو للمنتج وصف معتمد، نستخدم أول جزء منه في وصف قوقل والمشاركة
    const metaDesc = p.description
      ? `${String(p.description).split('\n')[0].slice(0, 150)} — ${BRAND}، جدة.`
      : desc;
    const rows = [
      ['كود الصنف', code(p)], ['القسم', p.mainCat], ['القسم الفرعي', p.subCat],
      ['الوحدة', p.unit], ['الكمية في الكرتون', p.boxQty ? `${p.boxQty} ${p.unit || ''}`.trim() : ''], ['السعر', 'عند التواصل']
    ].filter(r => r[1]);
    const body = `
    <nav class="sp-crumbs" aria-label="مسار الصفحة"><a href="../../">الرئيسية</a> › <a href="../../c/${cs}/">${esc(p.mainCat)}</a> › <span>${esc(name)}</span></nav>
    <article class="sp-product">
      <div class="sp-gallery">${imgs.map((u, i) => `<img src="${esc(u)}" alt="${esc(name)}${i ? ` — صورة ${i + 1}` : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="600" height="600">`).join('')}</div>
      <div class="sp-info">
        <h1>${esc(name)}</h1>
        ${p.description ? `<p class="sp-desc">${esc(p.description)}</p>` : `<p class="sp-desc">${esc(name)} متوفر بالجملة لدى مؤسسة ${BRAND}، ضمن تشكيلة ${esc(p.subCat || p.mainCat)}. للطلب أو الاستفسار عن السعر والكمية تواصل معنا عبر واتساب.</p>`}
        <table class="sp-table"><tbody>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
        <div class="sp-order" data-id="${esc(p.id)}" data-name="${esc(p.name || name)}" data-cat="${esc(p.mainCat || '')}" data-unit="${esc(p.orderUnit || p.unit || 'حبة')}" data-box="${esc(p.boxQty || '')}" data-units="${esc((p.orderUnits || []).join(','))}">
          <div class="sp-order-units" role="group" aria-label="اختر الوحدة"></div>
          <div class="sp-order-stepper">
            <button type="button" class="sp-step" data-step="-1" aria-label="نقّص الكمية">−</button>
            <input type="text" inputmode="numeric" value="1" aria-label="الكمية">
            <button type="button" class="sp-step" data-step="1" aria-label="زِد الكمية">+</button>
          </div>
          <button type="button" class="sp-btn sp-btn-add">أضف لقائمة الطلب 🛒</button>
          <p class="sp-order-note" role="status"></p>
        </div>
        <div class="sp-actions">
          <a class="sp-btn sp-btn-wa" href="${waLink(`السلام عليكم، أبغى أستفسر عن: ${name}${code(p) ? ` (كود ${code(p)})` : ''}\n${canonical}`)}">اطلب عبر واتساب</a>
          <a class="sp-btn" href="../../products.html?product=${p.id}">افتح في الكتالوج</a>
        </div>
      </div>
    </article>
    ${related.length ? `<section class="sp-related"><h2>منتجات مشابهة من ${esc(p.subCat)}</h2><ul class="sp-grid">${related.map(r => card(r, 2, withPage.has(String(r.id)))).join('')}</ul></section>` : ''}`;
    const productLd = { '@context': 'https://schema.org', '@type': 'Product', name, image: imgs, sku: code(p) || undefined,
      gtin: undefined, category: [p.mainCat, p.subCat].filter(Boolean).join(' > '), description: metaDesc,
      brand: undefined, url: canonical, seller: { '@id': `${SITE}/#store` },
      // السعر يُعطى عند التواصل (بيع جملة)، فما نكتب رقم سعر وهمي؛ نكتفي بتوفر المنتج
      // حتى تستوفي صفحة المنتج شرط جوجل لوجود "offers" بدون سعر مضلل.
      offers: { '@type': 'Offer', availability: 'https://schema.org/InStock', url: canonical, itemCondition: 'https://schema.org/NewCondition' } };
    if (p.barcode) productLd.productID = p.barcode;
    await writePage(`p/${p.id}`, layout({ title: `${name} | ${BRAND}`, description: metaDesc, canonical, ogImage: imgs[0], depth: 2, body,
      jsonLd: [productLd, breadcrumbLd([{ name: 'الرئيسية', url: `${SITE}/` }, { name: p.mainCat, url: `${SITE}/c/${cs}/` }, { name, url: canonical }])] }));
    urls.push(canonical);
  }

  // صفحات الأقسام
  for (const c of cats) {
    const cs = catSlug.get(c.name);
    const canonical = `${SITE}/c/${cs}/`;
    const items = products.filter(p => p.mainCat === c.name);
    if (!items.length) continue;
    const subs = [...new Set([...(c.subCats || []), ...items.map(p => p.subCat)])].filter(s => items.some(p => p.subCat === s));
    const ogImg = (items.find(p => withPage.has(String(p.id)))?.images || []).find(u => !isPlaceholder(u));
    const intro = c.info || c.description || '';
    const desc = `${c.name} بالجملة من مؤسسة ${BRAND} في جدة: ${subs.slice(0, 6).join('، ')}. ${items.length} صنف، والسعر عند التواصل.`;
    const sections = subs.map(s => {
      const m = subMeta[`${c.name}|||${s}`] || {};
      const list = items.filter(p => p.subCat === s);
      return `<section class="sp-sub" id="${esc(slug(s))}"><h2>${esc(s)} <small>(${list.length})</small></h2>${m.info ? `<p>${esc(m.info)}</p>` : ''}<ul class="sp-grid">${list.map(p => card(p, 2, withPage.has(String(p.id)))).join('')}</ul></section>`;
    }).join('\n');
    const body = `
    <nav class="sp-crumbs" aria-label="مسار الصفحة"><a href="../../">الرئيسية</a> › <a href="../">الأقسام</a> › <span>${esc(c.name)}</span></nav>
    <header class="sp-cat-head"><h1>${esc(c.name)} بالجملة</h1>
      <p>${intro ? `${esc(intro)}. ` : ''}تشكيلة ${esc(c.name)} لدى مؤسسة ${BRAND} في جدة — ${items.length} صنف في ${subs.length} أقسام فرعية. الأسعار للجملة وتُعطى عند التواصل.</p>
      <nav class="sp-chips">${subs.map(s => `<a href="#${esc(slug(s))}">${esc(s)}</a>`).join('')}</nav>
      <a class="sp-btn sp-btn-wa" href="${waLink(`السلام عليكم، أبغى أستفسر عن قسم ${c.name}`)}">استفسر عن القسم عبر واتساب</a>
    </header>
    ${sections}`;
    const listLd = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${c.name} بالجملة`, url: canonical, description: desc,
      isPartOf: { '@id': `${SITE}/#store` } };
    await writePage(`c/${cs}`, layout({ title: `${c.name} بالجملة في جدة | ${BRAND}`, description: desc, canonical, ogImage: ogImg, depth: 2, body,
      jsonLd: [listLd, breadcrumbLd([{ name: 'الرئيسية', url: `${SITE}/` }, { name: 'الأقسام', url: `${SITE}/c/` }, { name: c.name, url: canonical }])] }));
    urls.push(canonical);
  }

  // فهرس الأقسام
  const idxBody = `
    <nav class="sp-crumbs" aria-label="مسار الصفحة"><a href="../">الرئيسية</a> › <span>الأقسام</span></nav>
    <header class="sp-cat-head"><h1>أقسام أدوات ولوازم الغاز بالجملة</h1><p>كل أقسام مؤسسة ${BRAND} في جدة: مواقد وأدوات الغاز، الرحلات والشواء، الدفايات وقطع الغيار.</p></header>
    <ul class="sp-cats">${cats.filter(c => products.some(p => p.mainCat === c.name)).map(c => {
      const n = products.filter(p => p.mainCat === c.name).length;
      const subs = [...new Set(products.filter(p => p.mainCat === c.name).map(p => p.subCat))].slice(0, 5);
      return `<li><a href="${catSlug.get(c.name)}/"><strong>${esc(c.name)}</strong><span>${n} صنف</span><small>${esc(subs.join('، '))}</small></a></li>`;
    }).join('')}</ul>`;
  await writePage('c', layout({ title: `أقسام المنتجات بالجملة | ${BRAND}`, description: `تصفح أقسام مؤسسة ${BRAND} في جدة: أدوات ولوازم الغاز والرحلات والشواء بالجملة.`,
    canonical: `${SITE}/c/`, depth: 1, body: idxBody, jsonLd: [breadcrumbLd([{ name: 'الرئيسية', url: `${SITE}/` }, { name: 'الأقسام', url: `${SITE}/c/` }])] }));

  // خريطة الموقع
  const core = ['', 'products.html', 'about.html', 'contact.html', 'c/'].map(u => `${SITE}/${u}`);
  const all = [...core, ...urls.filter(u => u.includes('/c/')), ...urls.filter(u => u.includes('/p/'))];
  await writeFile(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map(u => `  <url><loc>${encodeURI(u)}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
  // قائمة المنتجات اللي لها صفحة ثابتة (ولها og:image حقيقية)، يقرأها products.html حتى زر المشاركة
  // ما يرسل رابط /p/<id>/ لمنتج ما له صفحة (كان يطلع رابط ميت بلا صورة).
  await mkdir(path.join(ROOT, 'assets'), { recursive: true });
  await writeFile(path.join(ROOT, 'assets', 'static-product-ids.json'), JSON.stringify([...withPage]));
  console.log(`products pages: ${withPage.size}, category pages: ${urls.filter(u => u.includes('/c/')).length}, sitemap urls: ${all.length}`);
}

main().catch(e => { console.error(e); process.exit(1); });
