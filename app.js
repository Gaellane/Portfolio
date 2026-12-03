// Affiche le contenu de data/portfolio.json : on modifie le JSON, pas ce fichier.
// Seul "about.paragraphs[]" accepte du HTML simple (<strong>) ; tout le reste est inséré en texte brut.

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null) continue;
    el.append(c.nodeType ? c : document.createTextNode(c));
  }
  return el;
}

const tags = (items) => h('ul', { class: 'tags' }, items.map((t) => h('li', {}, t)));
const head = (eyebrow, title) =>
  h('div', { class: 'head reveal' }, h('div', { class: 'eyebrow' }, eyebrow), h('h2', {}, title));
const external = (href) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener' } : {});
const pad = (n) => String(n).padStart(2, '0');

// Largeurs des cartes projet (colonnes sur 12), répétées : 7+5, 5+7, 6+6
const SPANS = ['s7', 's5', 's5', 's7', 's6', 's6'];

function render(d) {
  const { site, hero } = d;
  document.documentElement.lang = site.lang;
  document.title = site.title;
  $('meta[name="description"]').content = site.description;

  // Navigation
  $('#logo').textContent = site.logo;
  $('#nav').append(...d.nav.map((n) => h('li', {}, h('a', { href: n.href }, n.label))));
  $('#nav-cta').textContent = hero.secondaryCta.label;
  $('#nav-cta').href = hero.secondaryCta.href;

  // Hero
  $('#hero').append(
    h('div', { class: 'status' }, hero.badge),
    h('h1', {}, hero.title + ' ', h('em', {}, hero.highlight), ' ' + hero.titleEnd),
    h('p', { class: 'lead' }, hero.text),
    h('div', { class: 'cta' },
      h('a', { class: 'btn', href: hero.primaryCta.href }, hero.primaryCta.label),
      h('a', { class: 'btn ghost', href: hero.secondaryCta.href }, hero.secondaryCta.label))
  );

  // Chiffres
  $('#stats').append(...d.stats.map((s) => h('div', { class: 'stat' }, h('strong', {}, s.value), h('span', {}, s.label))));

  // Profil + photo (section masquée si "profile" est absent du JSON)
  if (d.profile) {
    const pr = d.profile;
    const initials = site.owner.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    const frame = h('div', { class: 'photo-frame' });
    const placeholder = () => frame.replaceChildren(h('span', { class: 'ph', 'aria-label': pr.alt || site.owner }, initials));
    if (pr.photo) {
      const img = h('img', { src: pr.photo, alt: pr.alt || site.owner, loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', placeholder);
      frame.append(img);
    } else placeholder();
    $('#profile').append(
      h('div', { class: 'photo reveal' }, frame),
      h('div', { class: 'reveal', style: '--d:1' },
        h('div', { class: 'eyebrow' }, pr.eyebrow),
        h('h2', {}, pr.title),
        h('p', { class: 'text' }, pr.text),
        h('dl', { class: 'facts' }, (pr.facts || []).map((f) => h('div', {}, h('dt', {}, f.label), h('dd', {}, f.value)))))
    );
  } else $('#profil').remove();

  // Projets ("theme" : "dark" = carte sombre, "soft" = carte grise, vide = carte à contour)
  const p = d.projects;
  $('#projects').append(
    head(p.eyebrow, p.title),
    h('div', { class: 'bento' }, p.items.map((it, i) =>
      h(it.link ? 'a' : 'article', {
        class: ['proj', it.theme, SPANS[i % SPANS.length], 'reveal'].filter(Boolean).join(' '),
        style: i % 2 ? '--d:1' : null,
        'data-base': it.theme || null,
        ...(it.link ? { href: it.link, ...external(it.link) } : {})
      },
        h('div', { class: 'top' }, h('span', { class: 'no' }, pad(i + 1))),
        h('div', {},
          h('h3', {}, it.title),
          h('p', {}, it.description),
          h('ul', { class: 'tech' }, it.tech.split('·').map((t) => t.trim()).filter(Boolean).map((t) => h('li', {}, t))))))
    )
  );

  // Compétences
  $('#skills').append(
    head(d.skills.eyebrow, d.skills.title),
    h('div', { class: 'skills' }, d.skills.groups.map((g, i) =>
      h('div', { class: 'skill reveal', style: `--d:${i % 3}` }, h('h3', {}, g.name), tags(g.items))))
  );

  // Parcours
  $('#experience').append(
    head(d.experience.eyebrow, d.experience.title),
    h('div', { class: 'timeline reveal' }, d.experience.items.map((r) =>
      h('div', { class: 'row' },
        h('time', {}, r.date),
        h('div', {}, h('h3', {}, r.title), r.description ? h('p', {}, r.description) : null),
        h('b', {}, r.place))))
  );

  // À propos
  $('#about').append(
    h('div', { class: 'reveal' }, h('div', { class: 'eyebrow' }, d.about.eyebrow), h('h2', {}, d.about.title)),
    h('div', { class: 'reveal' },
      d.about.paragraphs.map((t) => h('p', { html: t })),
      d.about.groups.map((g) => [h('h3', {}, g.name), tags(g.items)]))
  );

  // Contact
  const c = d.contact, f = c.form;
  const form = h('form', { class: 'form' },
    h('div', {}, h('label', { for: 'f-nom' }, f.name), h('input', { id: 'f-nom', name: 'nom', type: 'text', placeholder: f.namePlaceholder, autocomplete: 'name', required: '' })),
    h('div', {}, h('label', { for: 'f-mail' }, f.email), h('input', { id: 'f-mail', name: 'email', type: 'email', placeholder: f.emailPlaceholder, autocomplete: 'email', required: '' })),
    h('div', {}, h('label', { for: 'f-msg' }, f.message), h('textarea', { id: 'f-msg', name: 'message', rows: '4', placeholder: f.messagePlaceholder, required: '' })),
    h('button', { class: 'btn', type: 'submit' }, f.submit));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const sujet = f.subject + form.nom.value;
    const corps = form.message.value + '\n\n' + form.nom.value + ' (' + form.email.value + ')';
    location.href = 'mailto:' + c.email + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps);
  });
  $('#contact-box').append(
    h('div', { class: 'contact reveal' },
      h('div', {},
        h('div', { class: 'eyebrow' }, c.eyebrow),
        h('h2', {}, c.title + ' ', h('em', {}, c.highlight), ' ' + c.titleEnd),
        h('p', { class: 'lead' }, c.lead),
        h('ul', { class: 'channels' }, c.channels.map((ch) =>
          h('li', {}, h('a', { href: ch.href, ...external(ch.href) },
            h('div', {}, h('small', {}, ch.label), ch.text),
            h('span', { class: 'go', 'aria-hidden': 'true' }, '↗')))))),
      form)
  );

  // Pied de page
  $('#copyright').textContent = `© ${new Date().getFullYear()} ${site.owner} · ${site.location}`;
  $('#footer-links').append(...d.footer.links.map((l) => h('li', {}, h('a', { href: l.href, ...external(l.href) }, l.label))));

  initProjects();
  initUI();
}

// Au clic, la carte colorée devient celle du projet choisi
function initProjects() {
  const cards = $$('.proj');
  const select = (card) => cards.forEach((c) => {
    const on = c === card;
    c.classList.toggle('dark', on);
    c.classList.toggle('soft', !on && c.dataset.base === 'soft');
    if (c.tagName !== 'A') c.setAttribute('aria-pressed', on);
  });
  cards.forEach((c) => {
    c.addEventListener('click', () => select(c));
    if (c.tagName === 'A') return;
    c.setAttribute('tabindex', '0');
    c.setAttribute('role', 'button');
    c.setAttribute('aria-pressed', c.classList.contains('dark'));
    c.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      select(c);
    });
  });
}

function initUI() {
  const header = $('#header'), burger = $('#burger');

  // Mode jour / nuit
  $('#theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Menu mobile
  const closeMenu = () => { header.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', header.classList.toggle('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) closeMenu(); });
  matchMedia('(min-width: 901px)').addEventListener('change', closeMenu);

  // Apparition au scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => io.observe(el));
}

fetch('data/portfolio.json')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(render)
  .catch((err) => {
    $('main').prepend(h('p', { style: 'padding:120px 24px;text-align:center' },
      'Impossible de charger data/portfolio.json (' + err.message + '). Lance un serveur local, ex. : npx serve'));
  });
