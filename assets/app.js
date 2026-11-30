/*
 * Renders the site from the JSON files in /data.
 * To update the site, edit the JSON files only:
 *   data/profile.json        name, headline, intro, about, links
 *   data/experience.json     jobs, newest first
 *   data/projects.json       projects, NEWEST FIRST (the first 5 are featured on the home page)
 *   data/publications.json   publications (sorted by year automatically)
 *   data/research-areas.json research topics
 *   data/skills.json         skill groups
 *   data/education.json      degrees and certifications
 */
(function () {
  'use strict';

  var FEATURED_PROJECTS = 5;
  var FEATURED_PUBLICATIONS = 3;

  var CATEGORIES = {
    professional: { label: 'Professional work', note: 'Client and consulting projects. Where no screenshot is shown, the data belongs to the client.' },
    research: { label: 'Research', note: '' },
    webgis: { label: 'Web GIS platforms', note: '' },
    dashboards: { label: 'Dashboards', note: '' },
    mobile: { label: 'Mobile apps', note: '' }
  };
  var AREA_ICONS = { traffic: 'fa-solid fa-route', rs: 'fa-solid fa-satellite', agri: 'fa-solid fa-wheat-awn', webgis: 'fa-solid fa-map-location-dot' };
  var LINK_ICONS = { Code: 'fa-brands fa-github', Paper: 'fa-solid fa-file-lines', 'Excel file': 'fa-solid fa-file-excel' };

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ext(url) { return /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ''; }
  function $(id) { return document.getElementById(id); }
  function put(id, html) { var el = $(id); if (el) el.innerHTML = html; }
  function load(name) {
    return fetch('data/' + name + '.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(name + ': ' + r.status);
      return r.json();
    });
  }

  // ---------- components ----------
  function socialList(links) {
    return '<ul class="social">' + links.map(function (l) {
      return '<li><a href="' + esc(l.url) + '"' + ext(l.url) + ' aria-label="' + esc(l.name) + '" title="' + esc(l.name) + '"><i class="' + esc(l.icon) + '" aria-hidden="true"></i></a></li>';
    }).join('') + '</ul>';
  }

  function projectCard(p) {
    var cat = CATEGORIES[p.category] ? CATEGORIES[p.category].label : '';
    var media = p.image
      ? '<div class="card-media"><img src="' + esc(p.image) + '" alt="Screenshot of ' + esc(p.title) + '" loading="lazy" width="800" height="450"><span class="chip">' + esc(cat) + '</span></div>'
      : '<div class="card-media cover"><i class="' + esc(p.icon || 'fa-solid fa-map') + '" aria-hidden="true"></i><span class="chip">' + esc(cat) + '</span></div>';
    var tags = '<ul class="tags">' + (p.tags || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    var links = (p.links && p.links.length) ? '<div class="card-links">' + p.links.map(function (l) {
      return '<a href="' + esc(l.url) + '"' + ext(l.url) + '><i class="' + (LINK_ICONS[l.label] || 'fa-solid fa-arrow-up-right-from-square') + '" aria-hidden="true"></i>' + esc(l.label) + '</a>';
    }).join('') + '</div>' : '';
    return '<article class="card" data-cat="' + esc(p.category) + '">' + media +
      '<div class="card-body"><div class="card-meta">' + esc(p.context) + '</div><h3>' + esc(p.title) + '</h3><p>' + esc(p.description) + '</p>' + tags + links + '</div></article>';
  }

  function pubItem(p, areaNames) {
    var authors = p.authors ? '<div class="pub-authors">' + esc(p.authors).replace(/(S\. A\. Sayed|S\. Ahmed Sayed)/g, '<strong>$1</strong>') + '</div>' : '';
    var topic = areaNames && areaNames[p.topic] ? '<span class="badge topic">' + esc(areaNames[p.topic]) + '</span>' : '';
    return '<li class="pub" data-cat="' + esc(p.topic) + '"><div class="pub-year">' + esc(p.year) + '</div><div>' +
      '<div class="pub-title">' + esc(p.title) + '</div>' + authors + '<div class="pub-venue">' + esc(p.venue) + '</div>' +
      '<div class="pub-foot"><span class="badge">' + esc(p.type) + '</span>' + topic +
      '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">View publication <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div></div></li>';
  }

  function experienceList(jobs, maxItems) {
    return '<div class="exp-list">' + jobs.map(function (j, i) {
      var items = maxItems ? j.items.slice(0, maxItems) : j.items;
      var now = /present/i.test(j.period) ? '<span class="badge-now">CURRENT</span>' : '';
      return '<article class="exp' + (now ? ' current' : '') + '"><div><div class="period">' + esc(j.period) + '</div><div class="company">' + esc(j.company) + '</div><div class="loc">' + esc(j.location) + '</div></div>' +
        '<div><h3>' + esc(j.title) + now + '</h3><ul>' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></article>';
    }).join('') + '</div>';
  }

  function skillsGrid(groups) {
    return '<div class="skills-grid">' + groups.map(function (g) {
      return '<div class="skill"><h3><i class="' + esc(g.icon) + '" aria-hidden="true"></i>' + esc(g.group) + '</h3><ul>' +
        g.items.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }

  function educationBlock(ed) {
    var degrees = '<ul class="edu-list">' + ed.degrees.map(function (d) {
      return '<li class="edu-item"><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i><div><strong>' + esc(d.degree) + '</strong><span>' + esc(d.institution) + '</span></div><span class="year">' + esc(d.year) + '</span></li>';
    }).join('') + '</ul>';
    var certs = '<div class="cert-card"><h3>Certifications</h3><ul>' + ed.certifications.map(function (c) {
      return '<li><i class="fa-solid fa-certificate" aria-hidden="true"></i><span>' + esc(c) + '</span></li>';
    }).join('') + '</ul></div>';
    return '<div class="edu-grid"><div>' + degrees + '</div>' + certs + '</div>';
  }

  function yearsSince(ym) {
    var p = String(ym).split('-'), now = new Date();
    var months = (now.getFullYear() - +p[0]) * 12 + (now.getMonth() + 1 - (+p[1] || 1));
    return Math.floor(months / 12);
  }
  function fact(icon, title, sub) {
    return '<div class="fact"><i class="' + icon + '" aria-hidden="true"></i><div><strong>' + esc(title) + '</strong><span>' + esc(sub) + '</span></div></div>';
  }

  function sortPubs(pubs) { return pubs.slice().sort(function (a, b) { return b.year - a.year; }); }

  function setupFilters(groupEl, listEl) {
    var buttons = groupEl.querySelectorAll('button');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-filter');
        buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        listEl.querySelectorAll('[data-cat]').forEach(function (item) {
          item.hidden = !(value === 'all' || item.getAttribute('data-cat') === value);
        });
        listEl.querySelectorAll('[data-group]').forEach(function (sec) {
          sec.hidden = sec.querySelectorAll('[data-cat]:not([hidden])').length === 0;
        });
      });
    });
  }

  // ---------- pages ----------
  function renderHome() {
    Promise.all([load('profile'), load('experience'), load('projects'), load('publications'), load('research-areas'), load('skills'), load('education')])
      .then(function (r) {
        var pr = r[0], exp = r[1], projects = r[2], pubs = sortPubs(r[3]), areas = r[4], skills = r[5], edu = r[6];
        var areaNames = {}; areas.forEach(function (a) { areaNames[a.id] = a.name; });

        put('hero-content',
          '<div><h1>' + esc(pr.name) + '</h1><p class="headline">' + esc(pr.headline) + '</p><p class="subheadline">' + esc(pr.subheadline) + '</p>' +
          '<p class="intro">' + esc(pr.intro) + '</p><p class="location"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ' + esc(pr.location) + '</p>' +
          '<div class="actions"><a class="btn btn-light" href="projects.html"><i class="fa-solid fa-diagram-project" aria-hidden="true"></i> View projects</a>' +
          '<a class="btn btn-ghost" href="' + esc(pr.cv_pdf) + '" download><i class="fa-solid fa-download" aria-hidden="true"></i> Download CV</a></div>' + socialList(pr.links) + '</div>' +
          '<div class="hero-photo"><img src="' + esc(pr.photo) + '" alt="Portrait of ' + esc(pr.name) + '" width="280" height="280"></div>');

        var years = yearsSince(pr.career_start);
        var orgs = exp.map(function (j) { return j.company; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).length;
        put('facts',
          fact('fa-solid fa-briefcase', years + '+ Years of Experience', 'GIS, spatial analytics & digital solutions') +
          fact('fa-solid fa-diagram-project', projects.length + ' Projects', 'Web GIS, mobile, BI & research') +
          fact('fa-solid fa-book-open', pubs.length + ' Publications', 'Journals, book chapters & conferences') +
          fact('fa-solid fa-graduation-cap', 'PhD Candidate', 'Computer Science, Cairo University'));

        put('about-text', pr.about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''));
        put('about-card', '<h3>At a glance</h3><dl>' + [
          ['Current role', pr.headline], ['Company', exp[0].company], ['Experience', years + '+ years, ' + exp.length + ' roles in ' + orgs + ' organizations'], ['Based in', pr.location],
          ['Education', 'PhD candidate, Computer Science'], ['Languages', pr.languages]
        ].map(function (x) { return '<div class="row"><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>');

        put('experience-featured', experienceList(exp, 3));
        put('projects-featured', '<div class="featured-grid">' + projects.slice(0, FEATURED_PROJECTS).map(projectCard).join('') + '</div>');

        var counts = {}; pubs.forEach(function (p) { counts[p.topic] = (counts[p.topic] || 0) + 1; });
        put('research-featured',
          '<div class="research-grid"><div class="phd-card"><div class="eyebrow">PhD research</div><h3>Real-time traffic flow prediction</h3><p>' + esc(pr.research_summary) + '</p>' +
          '<a class="btn btn-light" href="publications.html"><i class="fa-solid fa-book-open" aria-hidden="true"></i> All publications</a></div>' +
          '<div class="areas">' + areas.map(function (a) {
            return '<div class="area"><i class="' + (AREA_ICONS[a.id] || 'fa-solid fa-flask') + '" aria-hidden="true"></i><div><h4>' + esc(a.name) + '<small>' + (counts[a.id] || 0) + ' papers</small></h4><p>' + esc(a.description) + '</p></div></div>';
          }).join('') + '</div></div>' +
          '<h3 style="margin:44px 0 16px">Recent publications</h3><ol class="pub-list">' + pubs.slice(0, FEATURED_PUBLICATIONS).map(function (p) { return pubItem(p, areaNames); }).join('') + '</ol>');

        put('skills', skillsGrid(skills));
        put('education', educationBlock(edu));
        put('contact-links', pr.links.map(function (l) {
          return '<li><a href="' + esc(l.url) + '"' + ext(l.url) + '><i class="' + esc(l.icon) + '" aria-hidden="true"></i>' + esc(l.name) + '</a></li>';
        }).join(''));
        var mail = $('contact-email'); if (mail) { mail.href = 'mailto:' + pr.email; mail.lastChild.textContent = ' ' + pr.email; }
        scrollToHash();
      }).catch(showError);
  }

  function renderProjects() {
    load('projects').then(function (projects) {
      var order = Object.keys(CATEGORIES).filter(function (k) { return projects.some(function (p) { return p.category === k; }); });
      put('project-filters', '<button data-filter="all" aria-pressed="true">All<span class="count">' + projects.length + '</span></button>' + order.map(function (k) {
        var n = projects.filter(function (p) { return p.category === k; }).length;
        return '<button data-filter="' + k + '" aria-pressed="false">' + esc(CATEGORIES[k].label) + '<span class="count">' + n + '</span></button>';
      }).join(''));
      put('project-list', order.map(function (k) {
        var items = projects.filter(function (p) { return p.category === k; });
        var note = CATEGORIES[k].note ? '<p class="group-note">' + esc(CATEGORIES[k].note) + '</p>' : '';
        return '<section class="group" data-group="' + k + '"><h2 class="group-title">' + esc(CATEGORIES[k].label) + '<span class="n">' + items.length + '</span></h2>' + note +
          '<div class="grid">' + items.map(projectCard).join('') + '</div></section>';
      }).join(''));
      setupFilters($('project-filters'), $('project-list'));
    }).catch(showError);
  }

  function renderPublications() {
    Promise.all([load('publications'), load('research-areas')]).then(function (r) {
      var pubs = sortPubs(r[0]), areas = r[1], names = {};
      areas.forEach(function (a) { names[a.id] = a.name; });
      put('pub-filters', '<button data-filter="all" aria-pressed="true">All topics<span class="count">' + pubs.length + '</span></button>' + areas.map(function (a) {
        var n = pubs.filter(function (p) { return p.topic === a.id; }).length;
        return '<button data-filter="' + a.id + '" aria-pressed="false">' + esc(a.name) + '<span class="count">' + n + '</span></button>';
      }).join(''));
      put('pub-list', pubs.map(function (p) { return pubItem(p, names); }).join(''));
      setupFilters($('pub-filters'), $('pub-list'));
    }).catch(showError);
  }

  function renderCV() {
    Promise.all([load('profile'), load('experience'), load('skills'), load('education')]).then(function (r) {
      var pr = r[0];
      put('cv-lead', esc(pr.headline) + '. ' + esc(pr.intro));
      var dl = $('cv-download'); if (dl) dl.href = pr.cv_pdf;
      put('cv-experience', experienceList(r[1]));
      put('cv-skills', skillsGrid(r[2]));
      put('cv-education', educationBlock(r[3]));
      put('cv-languages', '<p>' + esc(pr.languages) + '</p>');
    }).catch(showError);
  }

  function showError(err) {
    console.error(err);
    document.querySelectorAll('.loading').forEach(function (el) {
      el.textContent = 'Content could not be loaded. Please refresh the page.';
    });
  }

  // Content is loaded after the page opens, so the browser's own jump to #section
  // happens too early. Scroll again once the content is in place.
  function scrollToHash() {
    if (!location.hash) return;
    var target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    requestAnimationFrame(function () { target.scrollIntoView({ block: 'start' }); });
    // images above the target can still change the layout; correct once more after they load
    window.addEventListener('load', function () { target.scrollIntoView({ block: 'start' }); }, { once: true });
  }

  // Highlight "Contact" in the menu when the contact section is targeted
  function updateNavState() {
    if (!nav) return;
    var links = nav.querySelectorAll('a');
    var onContact = document.body.getAttribute('data-page') === 'home' && location.hash === '#contact';
    links.forEach(function (a) {
      var href = a.getAttribute('href');
      var current = onContact ? href === 'index.html#contact' : a.hasAttribute('data-current');
      if (current) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  // ---------- common ----------
  var toggle = document.querySelector('.nav-toggle');
  var nav = $('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var y = $('year'); if (y) y.textContent = new Date().getFullYear();
  if (nav) {
    nav.querySelectorAll('a[aria-current]').forEach(function (a) { a.setAttribute('data-current', ''); });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
    });
  }
  window.addEventListener('hashchange', updateNavState);
  updateNavState();

  var page = document.body.getAttribute('data-page');
  if (page === 'home') renderHome();
  else if (page === 'projects') renderProjects();
  else if (page === 'publications') renderPublications();
  else if (page === 'cv') renderCV();
})();
