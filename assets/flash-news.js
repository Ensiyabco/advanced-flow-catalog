/* فلاش «جديد الأنسياب»: أول ما الزبون يفتح الموقع يطلع له آخر الأخبار
   (منتج جديد، توفّر من جديد، وصلت كمية، عرض خاص). المشرف يحددها من نافذة المنتج. */
(() => {
  'use strict';
  const cfg = window.ANSIYAB_SUPABASE || {
    url: 'https://gexufsqafnswqesqdoqu.supabase.co',
    publishableKey: 'sb_publishable_xBb23C8kurdhy3dejCiNvA_bxoU-kYW'
  };
  const TYPES = {
    new:   { label: 'منتج جديد',        icon: '🆕', color: '#16a34a' },
    back:  { label: 'توفّر من جديد',     icon: '🔄', color: '#2563eb' },
    stock: { label: 'وصلت كمية جديدة',  icon: '📦', color: '#0d9488' },
    offer: { label: 'عرض خاص',          icon: '🔥', color: '#dc2626' }
  };
  window.EnsiyabFlashTypes = TYPES;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, area = localStorage) { try { return area.getItem(k); } catch { return null; } },
    set(k, v, area = localStorage) { try { area.setItem(k, v); } catch {} }
  };
  const inCatalog = /products\.html$/.test(location.pathname) || typeof window.openProductSheet === 'function';
  const base = location.pathname.includes('/advanced-flow-catalog/') ? '/advanced-flow-catalog/' : '/';

  const css = `
  .ef-pill{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9998;border:0;border-radius:999px;padding:10px 18px;
    font:800 14px Tajawal,Tahoma,sans-serif;color:#fff;background:linear-gradient(135deg,#dc2626,#f59e0b);box-shadow:0 8px 24px rgba(220,38,38,.35);cursor:pointer;
    display:flex;align-items:center;gap:8px;animation:efPulse 2s ease-in-out infinite}
  .ef-pill b{background:#fff;color:#dc2626;border-radius:999px;min-width:22px;height:22px;display:inline-grid;place-items:center;font-size:12px}
  @keyframes efPulse{0%,100%{box-shadow:0 8px 24px rgba(220,38,38,.35)}50%{box-shadow:0 8px 34px rgba(245,158,11,.75)}}
  .ef-back{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:14px;
    animation:efFade .25s ease-out}
  @keyframes efFade{from{opacity:0}to{opacity:1}}
  .ef-box{width:min(760px,100%);max-height:92vh;overflow:hidden;background:#fff;border-radius:22px;direction:rtl;font-family:Tajawal,Tahoma,sans-serif;
    box-shadow:0 30px 80px rgba(0,0,0,.35);display:flex;flex-direction:column;animation:efPop .45s cubic-bezier(.2,1.4,.4,1)}
  @keyframes efPop{from{transform:scale(.8) translateY(30px);opacity:0}to{transform:none;opacity:1}}
  .ef-head{position:relative;padding:18px 20px 14px;color:#fff;background:linear-gradient(120deg,#0b3767,#1a5fa8 55%,#dc2626);overflow:hidden}
  .ef-head::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);
    transform:translateX(100%);animation:efShine 2.6s ease-in-out infinite}
  @keyframes efShine{0%{transform:translateX(100%)}60%,100%{transform:translateX(-100%)}}
  .ef-head h2{margin:0;font-size:22px;font-weight:900;display:flex;align-items:center;gap:8px}
  .ef-head h2 span{display:inline-block;animation:efBolt 1s steps(2) infinite}
  @keyframes efBolt{50%{opacity:.25}}
  .ef-head p{margin:4px 0 0;font-size:14px;opacity:.9}
  .ef-x{position:absolute;top:10px;left:12px;z-index:1;border:0;background:rgba(255,255,255,.2);color:#fff;width:34px;height:34px;border-radius:50%;font-size:20px;cursor:pointer}
  .ef-list{display:flex;gap:12px;overflow-x:auto;padding:16px;scroll-snap-type:x mandatory}
  .ef-card{flex:0 0 190px;scroll-snap-align:start;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;background:#fff;display:flex;flex-direction:column;
    text-align:right;cursor:pointer;padding:0;font:inherit;color:#0f172a;transition:transform .15s}
  .ef-card:hover{transform:translateY(-3px)}
  .ef-img{position:relative;aspect-ratio:1;background:#f8fafc}
  .ef-img img{width:100%;height:100%;object-fit:contain}
  .ef-tag{position:absolute;top:8px;right:8px;color:#fff;font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.2)}
  .ef-name{padding:9px 10px 2px;font-weight:800;font-size:14px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .ef-note{padding:0 10px;font-size:13px;font-weight:800;color:#dc2626}
  .ef-go{margin:8px 10px 10px;font-size:13px;font-weight:800;color:#1a5fa8}
  .ef-foot{display:flex;gap:10px;justify-content:center;padding:0 16px 16px;flex-wrap:wrap}
  .ef-foot a{border-radius:12px;padding:10px 16px;font-weight:800;font-size:14px;text-decoration:none}
  .ef-foot .ef-cat{background:#0b3767;color:#fff}.ef-foot .ef-wa{background:#1f9d55;color:#fff}
  .ef-ribbon{position:absolute;top:10px;right:10px;z-index:3;color:#fff;font:800 12px Tajawal,Tahoma,sans-serif;padding:4px 10px;border-radius:999px;
    box-shadow:0 2px 8px rgba(0,0,0,.2);pointer-events:none;animation:efPulse 2.4s ease-in-out infinite}
  @media (prefers-reduced-motion:reduce){.ef-pill,.ef-box,.ef-head::after,.ef-head h2 span,.ef-ribbon,.ef-back{animation:none}}
  @media (max-width:520px){.ef-card{flex-basis:158px}.ef-head h2{font-size:19px}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function openItem(id) {
    if (typeof window.openProductSheet === 'function') {
      close();
      window.openProductSheet(Number(id));
    } else {
      location.href = base + 'products.html?product=' + encodeURIComponent(id);
    }
  }

  let panel = null;
  function close() {
    if (panel) { panel.remove(); panel = null; }
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }

  function show(items) {
    close();
    panel = document.createElement('div');
    panel.className = 'ef-back';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'جديد الأنسياب المتقدم');
    panel.innerHTML = `
      <div class="ef-box">
        <div class="ef-head">
          <button class="ef-x" type="button" aria-label="إغلاق">×</button>
          <h2><span>⚡</span> جديد الأنسياب المتقدم</h2>
          <p>آخر التحديثات على منتجاتنا — اضغط على المنتج لتشوف تفاصيله</p>
        </div>
        <div class="ef-list">${items.map(it => {
          const t = TYPES[it.flash.type] || TYPES.new;
          const note = it.flash.text ? `<div class="ef-note">${esc(it.flash.text)}</div>` : '';
          return `<button class="ef-card" type="button" data-id="${esc(it.id)}">
            <div class="ef-img"><img loading="lazy" decoding="async" src="${esc(it.img || base + 'assets/images/logo-sm.webp')}" alt="${esc(it.name)}">
              <span class="ef-tag" style="background:${t.color}">${t.icon} ${t.label}</span></div>
            <div class="ef-name">${esc(it.name)}</div>${note}
            <div class="ef-go">شوف المنتج ←</div>
          </button>`;
        }).join('')}</div>
        <div class="ef-foot">
          <a class="ef-cat" href="${base}products.html">تصفح الكتالوج كامل</a>
          <a class="ef-wa" href="https://wa.me/966509696204?text=${encodeURIComponent('السلام عليكم، أبغى أستفسر عن الجديد والعروض')}" target="_blank" rel="noopener">اسألنا واتساب</a>
        </div>
      </div>`;
    panel.addEventListener('click', e => {
      if (e.target === panel || e.target.closest('.ef-x')) return close();
      const card = e.target.closest('.ef-card');
      if (card) openItem(card.dataset.id);
      if (e.target.closest('.ef-cat') && inCatalog) { e.preventDefault(); close(); }
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(panel);
    panel.querySelector('.ef-x').focus();
  }

  function pill(items) {
    let btn = document.querySelector('.ef-pill');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ef-pill';
      document.body.appendChild(btn);
    }
    btn.innerHTML = `⚡ الجديد والعروض <b>${items.length}</b>`;
    btn.onclick = () => show(items);
  }

  async function load() {
    try {
      const res = await fetch(cfg.url + '/rest/v1/rpc/catalog_flash', {
        method: 'POST',
        headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
        body: '{}'
      });
      if (!res.ok) return;
      const items = (await res.json()).filter(it => it && it.flash && TYPES[it.flash.type]);
      window.EnsiyabFlashItems = items;
      if (!items.length) return;
      pill(items);
      const latest = items.map(it => it.flash.at).sort().pop();
      const seen = store.get('ensiyab-flash-seen');
      const shownThisVisit = store.get('ensiyab-flash-shown', sessionStorage);
      if (!shownThisVisit || !seen || latest > seen) {
        store.set('ensiyab-flash-shown', '1', sessionStorage);
        store.set('ensiyab-flash-seen', latest);
        // ننتظر شوي عشان الصفحة تتحمل أول
        setTimeout(() => { if (!document.querySelector('.modal-overlay[style*="flex"]')) show(items); }, 1200);
      }
    } catch { /* بدون إنترنت أو خطأ: ما نعرض شيء */ }
  }
  window.EnsiyabFlash = { show: (list = window.EnsiyabFlashItems) => list?.length && show(list), reload: load };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
