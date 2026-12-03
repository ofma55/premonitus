// Renders the site from the JSON files in /content.
// Edit content with Pages CMS (or directly in the JSON files); this script rarely needs changing.
{
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const url = u => {
    u = String(u || '').trim();
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    if (u.startsWith('/')) u = u.slice(1);           // CMS writes /media/x.jpg; keep paths relative
    return /^[\w.\-\/%]+$/.test(u) ? u : '';
  };
  const inline = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
      const h = url(u.replace(/&amp;/g, '&'));
      return h ? `<a href="${esc(h)}">${t}</a>` : t;
    });
  // Tiny text format: blank line = new paragraph, "- " = bullet, **bold**, [text](link)
  const md = text => String(text || '').trim().split(/\n\s*\n/).map(block => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length && lines.every(l => /^[-*] /.test(l)))
      return '<ul>' + lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('') + '</ul>';
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('');
  const fmtDate = d => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
    if (!m) return esc(d);
    return new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
  };
  const $ = s => document.querySelector(s);
  const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };
  const text = (sel, t) => document.querySelectorAll(sel).forEach(el => { el.textContent = t; });
  const hide = sel => document.querySelectorAll(sel).forEach(el => { el.hidden = true; });
  const load = p => fetch(p, {cache: 'no-cache'}).then(r => { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); });

  const common = site => {
    text('[data-name]', site.name || '');
    text('[data-brand]', site.brand || '');
    text('[data-year]', String(new Date().getFullYear()));
    const logo = url(site.logo);
    document.querySelectorAll('[data-logo]').forEach(el => { if (logo) el.src = logo; else el.hidden = true; });
  };

  const projects = p => {
    if (!p || (!(p.highlights || []).length && !(p.assignments || []).length)) { hide('#projects, a[href="#projects"]'); return; }
    set('#projects-intro', md(p.intro));
    set('#highlights', (p.highlights || []).map(h => `<li><span class="yr">${esc(h.years)}</span><div>
      <h4>${esc(h.country)}</h4><p class="cl">${esc(h.client)}</p><p>${inline(h.text)}</p></div></li>`).join(''));
    const rows = p.assignments || [], SHOW = 8;
    if (!rows.length) hide('.sub, #assign');
    $('#assign tbody').innerHTML = rows.map((a, i) => `<tr${i >= SHOW ? ' class="extra" hidden' : ''}>
      <td data-l="Year">${esc(a.year)}</td><td class="c" data-l="Where"><b>${esc(a.country)}</b><span>${esc(a.client)}</span></td><td data-l="Assignment">${esc(a.task)}</td></tr>`).join('');
    const btn = $('#assign-more');
    if (rows.length > SHOW) {
      btn.hidden = false;
      btn.textContent = `Show all ${rows.length} assignments`;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        document.querySelectorAll('#assign .extra').forEach(r => { r.hidden = !open; });
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'Show fewer' : `Show all ${rows.length} assignments`;
      });
    }
  };

  const home = (site, news, proj) => {
    projects(proj);
    document.title = [site.brand, [site.name, site.role].filter(Boolean).join(', ')].filter(Boolean).join(': ');
    text('#tagline', site.tagline || site.name || '');
    text('#approach-title', site.approach_title || '');
    set('#approach-text', md(site.approach_text));
    const aimg = $('#approach-img');
    if (url(site.approach_image)) { aimg.src = url(site.approach_image); aimg.alt = site.approach_image_alt || ''; aimg.hidden = false; }
    if (!site.approach_text) hide('#approach, a[href="#approach"]');
    const meta = $('meta[name=description]');
    if (meta && site.short_bio) meta.content = site.short_bio.split('\n')[0];
    text('[data-role]', site.role || '');
    text('[data-loc]', site.location || '');
    set('#bio', md(site.short_bio));
    const img = $('#photo');
    if (site.photo && url(site.photo)) { img.src = url(site.photo); img.alt = site.photo_alt || site.name || ''; }
    else hide('.portrait');

    set('#about-text', md(site.about));
    const cv = url(site.cv_file);
    if (cv) {
      set('#cv', `<a href="${esc(cv)}">${esc(site.cv_label || 'Download CV')}</a>`);
      $('#hero-cv').href = cv; $('#hero-cv').hidden = false;
    } else hide('#cv');

    set('#services-intro', md(site.services_intro));
    const acts = site.activities || [];
    if (acts.length) set('#acts', acts.map(a => `<article class="svc">
        <h3>${esc(a.title)}</h3>
        ${a.question ? `<p class="q">${inline(a.question)}</p>` : ''}
        <div class="svc-cols">
          ${a.scope ? `<div><h4>What it includes</h4><div class="prose">${md(a.scope)}</div></div>` : ''}
          ${a.experience ? `<div><h4>Experience</h4><div class="prose">${md(a.experience)}</div></div>` : ''}
        </div>
        ${a.example ? `<details class="ex"><summary>Example</summary><div class="prose">${md(a.example)}</div></details>` : ''}
      </article>`).join(''));
    else hide('#services, a[href="#services"]');

    const items = ((news && news.items) || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    set('#news-list', items.length ? items.map(n => {
      const img = url(n.image), link = url(n.link);
      return `<li><time datetime="${esc(n.date)}">${fmtDate(n.date)}</time><div>
        <h3>${esc(n.title)}</h3>${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ''}
        <div class="prose">${md(n.text)}</div>
        ${link ? `<a class="more" href="${esc(link)}">${esc(n.link_label || 'Read more')}</a>` : ''}</div></li>`;
    }).join('') : '<li class="empty">No news yet.</li>');

    const links = (site.links || []).filter(l => url(l.url));
    if (links.length) set('#links-list', links.map(l => `<li><a href="${esc(url(l.url))}">${esc(l.label || l.url)}</a>${l.note ? `<span>${esc(l.note)}</span>` : ''}</li>`).join(''));
    else hide('#links, a[href="#links"]');

    set('#contact-intro', md(site.contact_intro));
    const rows = [];
    if (site.email) { const m = $('#mail'); m.href = 'mailto:' + site.email; m.textContent = site.email; } else hide('#mail');
    if (site.phone) rows.push(['Phone', `<a href="tel:${esc(site.phone.replace(/[^\d+]/g, ''))}">${esc(site.phone)}</a>`]);
    if (site.linkedin && url(site.linkedin)) rows.push(['LinkedIn', `<a href="${esc(url(site.linkedin))}">View profile</a>`]);
    if (site.location) rows.push(['Location', esc(site.location)]);
    set('#contact-dl', rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join(''));
    if (site.email) { const h = $('#hero-mail'); h.href = 'mailto:' + site.email; }
  };

  const missing = '<span class="missing">bitte ergänzen / to be added</span>';
  const impressum = legal => {
    const rows = [
      ['company_name', 'Name / Firmenwortlaut', 'Name of the business'],
      ['owner_name', 'Inhaber', 'Owner'],
      ['legal_form', 'Rechtsform', 'Legal form'],
      ['business_purpose', 'Unternehmensgegenstand', 'Business purpose'],
      ['uid', 'UID-Nummer', 'VAT ID'],
      ['fn_number', 'Firmenbuchnummer', 'Company register number'],
      ['fn_court', 'Firmenbuchgericht', 'Register court'],
      ['seat', 'Standort', 'Place of business'],
      ['address', 'Anschrift', 'Address'],
      ['phone', 'Telefon', 'Phone'],
      ['email', 'E-Mail', 'Email'],
      ['chamber', 'Kammerzugehörigkeit', 'Chamber membership'],
      ['trade', 'Gewerbe', 'Trade licence'],
      ['authority', 'Gewerbebehörde', 'Supervisory authority'],
      ['professional_title', 'Berufsbezeichnung', 'Professional title'],
      ['awarding_state', 'Verleihungsstaat', 'Awarding state'],
      ['regulations', 'Anwendbare Rechtsvorschriften', 'Applicable regulations']
    ];
    const optional = ['owner_name', 'uid', 'fn_number', 'fn_court', 'phone', 'chamber', 'trade', 'authority', 'professional_title', 'awarding_state', 'regulations'];
    set('#imp', rows.map(([k, de, en]) => {
      let v = String(legal[k] || '').trim();
      if (!v && optional.includes(k)) return '';
      let html = v ? esc(v).replace(/\n/g, '<br>') : missing;
      if (k === 'email' && v) html = `<a href="mailto:${esc(v)}">${esc(v)}</a>`;
      if (k === 'regulations' && v) html = html.replace('www.ris.bka.gv.at', '<a href="https://www.ris.bka.gv.at">www.ris.bka.gv.at</a>');
      return `<dt>${de}<span>${en}</span></dt><dd>${html}</dd>`;
    }).join(''));
  };

  const privacy = legal => {
    document.querySelectorAll('[data-legal]').forEach(el => {
      const v = String(legal[el.dataset.legal] || '').trim();
      el.innerHTML = v ? esc(v).replace(/\n/g, '<br>') : missing;
    });
    document.querySelectorAll('[data-legal-mail]').forEach(el => {
      if (legal.email) { el.href = 'mailto:' + legal.email; el.textContent = legal.email; }
    });
  };

  const page = document.body.dataset.page;
  Promise.all([load('content/site.json'), page === 'home' ? load('content/news.json') : null, page !== 'home' ? load('content/legal.json') : null, page === 'home' ? load('content/projects.json').catch(() => null) : null])
    .then(([site, news, legal, proj]) => {
      common(site);
      if (page === 'home') home(site, news, proj);
      if (page === 'impressum') impressum(legal);
      if (page === 'privacy') privacy(legal);
    })
    .catch(err => {
      console.error(err);
      const m = document.getElementById('load-error');
      if (m) m.hidden = false;
    });
}
