/**
 * PaperFlow — Front Page Controller & Per-Teacher Tenant Hydrator
 */
(function () {
  'use strict';

  var shared = window.SITE_CONFIG || {};
  var SITE_CONFIG = {
    teacherSlug: '',
    teacherName: shared.teacherName || 'PaperFlow',
    teacherNameUpper: shared.teacherName || 'PaperFlow',
    qualification: shared.subject || 'Online Classes & Examinations',
    subject: shared.subject || 'Online Classes & Examinations',
    subtitle: shared.tagline || 'Multi-Tenant Online Examination & Tuition Platform',
    links: {
      signIn: '/portal/index.html',
      classModules: '/portal/index.html?section=modules',
      onlineExams: '/portal/index.html?section=exams',
      studentPortal: '/portal/index.html?section=portal',
      superAdmin: '/portal/index.html?mode=super-admin',
      enrol: '#enrol'
    }
  };

  window.FRONTPAGE_CONFIG = SITE_CONFIG;

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeImgUrl(url) {
    if (typeof url !== 'string') return '/assets/teacher-placeholder.svg';
    var trimmed = url.trim();
    if (!trimmed || trimmed.indexOf('..') !== -1) return '/assets/teacher-placeholder.svg';
    if (/^(https?:\/\/|\/assets\/)/i.test(trimmed)) return trimmed;
    return '/assets/teacher-placeholder.svg';
  }

  function sanitizeHexColor(hex, fallback) {
    return typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex.trim()) ? hex.trim() : fallback;
  }

  function detectTeacherSlug() {
    var params = new URLSearchParams(window.location.search);
    var querySlug = (params.get('teacher') || '').trim().toLowerCase();
    if (querySlug) return querySlug;
    var pathMatch = window.location.pathname.match(/^\/t\/([a-z0-9-]+)\/?$/i);
    if (pathMatch && pathMatch[1]) return pathMatch[1].toLowerCase();
    return '';
  }

  function buildTeacherLinks(slug) {
    var prefix = slug ? '?teacher=' + encodeURIComponent(slug) : '';
    var joiner = slug ? '&' : '?';
    SITE_CONFIG.teacherSlug = slug || '';
    SITE_CONFIG.links.signIn = '/portal/index.html' + prefix;
    SITE_CONFIG.links.classModules = '/portal/index.html' + prefix + joiner + 'section=modules';
    SITE_CONFIG.links.onlineExams = '/portal/index.html' + prefix + joiner + 'section=exams';
    SITE_CONFIG.links.studentPortal = '/portal/index.html' + prefix + joiner + 'section=portal';
    SITE_CONFIG.links.superAdmin = '/portal/index.html?mode=super-admin';
  }

  function applyConfig() {
    document.querySelectorAll('[data-config="brand-name"]').forEach(function (el) {
      el.textContent = SITE_CONFIG.teacherName;
    });
    document.querySelectorAll('[data-link="signin"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.signIn);
    });
    document.querySelectorAll('[data-link="modules"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.classModules);
    });
    document.querySelectorAll('[data-link="exams"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.onlineExams);
    });
    document.querySelectorAll('[data-link="portal"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.studentPortal);
    });
    document.querySelectorAll('[data-link="super-admin"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.superAdmin);
    });
    document.querySelectorAll('[data-link="enrol"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.enrol);
    });
    document.querySelectorAll('[data-section-portal]').forEach(function (el) {
      var target = el.getAttribute('data-section-portal');
      var url = SITE_CONFIG.links[target] || SITE_CONFIG.links.signIn;
      el.setAttribute('href', url);
    });
  }

  function updateFavicon(letter, primaryColor, accentColor) {
    var link = document.getElementById('pf-favicon');
    if (!link) return;
    var safeLetter = String(letter || 'P').charAt(0).toUpperCase().replace(/[^A-Z0-9\u0D80-\u0DFF]/g, '') || 'P';
    var p = encodeURIComponent(sanitizeHexColor(primaryColor, '#1F3D2B'));
    var a = encodeURIComponent(sanitizeHexColor(accentColor, '#C9953A'));
    link.setAttribute(
      'href',
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='" +
        p +
        "'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='Noto Sans Sinhala,Arial,sans-serif' font-weight='800' font-size='28' fill='" +
        a +
        "'%3E" +
        encodeURIComponent(safeLetter) +
        '%3C/text%3E%3C/svg%3E'
    );
  }

  function renderTeacherBranding(teacher) {
    if (typeof window.applyPaperFlowTeacherConfig === 'function') {
      window.applyPaperFlowTeacherConfig(teacher);
    }

    var cfg = window.SITE_CONFIG || {};
    var name = teacher.name || cfg.teacherName || 'PaperFlow Educator';
    var subject = teacher.subject || 'Online Classes';
    var institute = teacher.instituteName || 'PaperFlow Academy';
    var headline = teacher.heroHeadline || (subject + ' with ' + name);
    var subtitle = teacher.heroSubtitle || (institute + ' · ' + name);
    var phone = String(teacher.phone || '').trim();
    var photoUrl = sanitizeImgUrl(teacher.photoUrl);
    var logoUrl = teacher.logoUrl ? sanitizeImgUrl(teacher.logoUrl) : '';
    var monogram = (cfg.monogramLeft || name.charAt(0) || 'P').toUpperCase();

    SITE_CONFIG.teacherName = name;
    SITE_CONFIG.teacherNameUpper = name;
    SITE_CONFIG.qualification = subject;
    SITE_CONFIG.subject = subject;
    SITE_CONFIG.subtitle = subtitle;

    document.title = name + ' | ' + institute + ' · PaperFlow';
    updateFavicon(monogram, teacher.primaryColor, teacher.accentColor);

    // Navbar brand + optional teacher logo
    document.querySelectorAll('[data-teacher-monogram]').forEach(function (el) {
      el.textContent = monogram;
      if (logoUrl) {
        el.style.display = 'none';
      } else {
        el.style.display = '';
      }
    });
    var logoImg = document.querySelector('[data-teacher-logo]');
    if (logoImg) {
      if (logoUrl && logoUrl !== '/assets/teacher-placeholder.svg') {
        logoImg.setAttribute('src', logoUrl);
        logoImg.setAttribute('alt', institute + ' logo');
        logoImg.hidden = false;
        logoImg.style.display = '';
      } else {
        logoImg.hidden = true;
        logoImg.style.display = 'none';
      }
    }

    // Hero card text
    var eyebrowEl = document.querySelector('[data-teacher-eyebrow]');
    if (eyebrowEl) eyebrowEl.textContent = subject;

    var heroHeadingEl = document.getElementById('hero-heading');
    if (heroHeadingEl) heroHeadingEl.textContent = headline;

    var subjectSpan = document.querySelector('[data-teacher-subject]');
    if (subjectSpan) subjectSpan.textContent = institute;

    var subTextSpan = document.querySelector('[data-teacher-subtitle-text]');
    if (subTextSpan) subTextSpan.textContent = subtitle;

    var secondaryBtn = document.querySelector('[data-hero-secondary-cta]');
    if (secondaryBtn) {
      secondaryBtn.setAttribute('href', '#modules-preview');
      secondaryBtn.textContent = 'View Modules';
    }

    var bubbleEl = document.querySelector('[data-teacher-bubble]');
    if (bubbleEl) bubbleEl.textContent = subject + ' · ' + institute;

    // Phone badge
    var phoneLinkEl = document.querySelector('[data-teacher-phone-link]');
    var phoneTextEl = document.querySelector('[data-teacher-phone]');
    if (phoneLinkEl && phoneTextEl) {
      if (phone) {
        phoneLinkEl.setAttribute('href', 'tel:' + phone.replace(/\s+/g, ''));
        phoneTextEl.textContent = phone;
        phoneLinkEl.hidden = false;
        phoneLinkEl.style.display = '';
      } else {
        phoneLinkEl.hidden = true;
        phoneLinkEl.style.display = 'none';
      }
    }

    // Institute badge pill
    var instWrap = document.querySelector('[data-teacher-institutes]');
    if (instWrap) {
      instWrap.innerHTML =
        '<span class="institute-badge-pill">' + escHtml(institute) + '</span>' +
        '<span class="institute-badge-pill">PaperFlow Portal</span>';
    }

    // Portraits
    var heroPhoto = document.querySelector('[data-teacher-photo]');
    if (heroPhoto) {
      heroPhoto.classList.toggle('is-fallback', photoUrl === '/assets/teacher-placeholder.svg');
      heroPhoto.setAttribute('src', photoUrl);
      heroPhoto.setAttribute('alt', name + ' portrait');
    }
    var aboutPhoto = document.querySelector('[data-teacher-about-photo]');
    if (aboutPhoto) {
      aboutPhoto.classList.toggle('is-fallback', photoUrl === '/assets/teacher-placeholder.svg');
      aboutPhoto.setAttribute('src', photoUrl);
      aboutPhoto.setAttribute('alt', name + ' portrait');
    }

    // About section
    var aboutKicker = document.querySelector('[data-teacher-about-kicker]');
    if (aboutKicker) aboutKicker.textContent = 'About the Educator';
    var aboutName = document.querySelector('[data-teacher-about-name]');
    if (aboutName) aboutName.textContent = name;
    var aboutSub = document.querySelector('[data-teacher-about-sub]');
    if (aboutSub) aboutSub.textContent = subject + ' · ' + institute;
    var aboutBadge = document.querySelector('[data-teacher-about-badge]');
    if (aboutBadge) aboutBadge.textContent = institute;
    var aboutBio = document.querySelector('[data-teacher-about-bio]');
    if (aboutBio) {
      aboutBio.textContent =
        name +
        ' conducts ' +
        subject +
        ' classes at ' +
        institute +
        '. Sign in to the Student Portal to access class modules, timed online MCQ papers, PDF exams, and live ranking reports.';
    }

    // Footer & CTA
    var ctaText = document.querySelector('[data-teacher-cta-text]');
    if (ctaText) {
      ctaText.textContent =
        'Sign in to ' + name + "'s PaperFlow student portal for online modules, timed papers, and rankings.";
    }
    var footerTitle = document.querySelector('[data-teacher-footer-title]');
    if (footerTitle) footerTitle.textContent = name;
    var footerSub = document.querySelector('[data-teacher-footer-sub]');
    if (footerSub) footerSub.textContent = subject + ' · ' + institute;
    var footerDesc = document.querySelector('[data-teacher-footer-desc]');
    if (footerDesc) footerDesc.textContent = subtitle;
    var copyrightEl = document.querySelector('[data-teacher-copyright]');
    if (copyrightEl) copyrightEl.textContent = '\u00A9 ' + name + ' (' + institute + '). Powered by PaperFlow.';

    // Hide platform directory when viewing a dedicated teacher page
    var dirSection = document.getElementById('teachers-directory');
    if (dirSection) {
      dirSection.hidden = true;
      dirSection.style.display = 'none';
    }

    applyConfig();
    if (typeof window.__paperflowUpdateSections === 'function') {
      window.__paperflowUpdateSections();
    }
  }

  function showUnavailableBanner(slug) {
    var banner = document.getElementById('pf-unavailable-banner');
    var titleEl = document.getElementById('pf-unavailable-title');
    var descEl = document.getElementById('pf-unavailable-desc');
    if (titleEl) {
      titleEl.textContent = 'Teacher portal "' + slug + '" is unavailable or inactive';
    }
    if (descEl) {
      descEl.textContent =
        'This teacher page could not be found or has been deactivated by the PaperFlow Main Admin.';
    }
    if (banner) {
      banner.hidden = false;
      banner.style.display = 'block';
    }
  }

  function renderTeachersDirectory(teachers) {
    var grid = document.getElementById('pf-teachers-grid');
    if (!grid) return;
    if (!Array.isArray(teachers) || teachers.length === 0) {
      grid.innerHTML =
        '<div style="grid-column:1/-1;background:var(--paper);border:1px dashed var(--border);border-radius:18px;padding:28px;text-align:center;">' +
          '<h3 style="margin:0 0 8px;color:var(--green-900);">No active teachers published yet</h3>' +
          '<p style="margin:0 0 16px;color:var(--muted);">Sign in to <strong>Main Admin</strong> to add teachers and customize their landing pages.</p>' +
          '<a href="/portal/index.html?mode=super-admin" class="btn-signin">Open Main Admin</a>' +
        '</div>';
      return;
    }

    grid.innerHTML = teachers
      .map(function (t) {
        var slug = String(t.slug || '').trim().toLowerCase();
        var primary = sanitizeHexColor(t.primaryColor, '#1F3D2B');
        var accent = sanitizeHexColor(t.accentColor, '#C9953A');
        var photo = sanitizeImgUrl(t.photoUrl);
        var landingHref = '/t/' + encodeURIComponent(slug);
        var portalHref = '/portal/index.html?teacher=' + encodeURIComponent(slug);
        return (
          '<article class="pf-teacher-card">' +
            '<div class="pf-teacher-card-accent" style="background:linear-gradient(90deg,' + escHtml(primary) + ' 0%,' + escHtml(accent) + ' 100%);"></div>' +
            '<div class="pf-teacher-card-body">' +
              '<div class="pf-teacher-card-head">' +
                '<img src="' + escHtml(photo) + '" alt="' + escHtml(t.name) + '" class="pf-teacher-avatar" onerror="this.onerror=null;this.src=\'/assets/teacher-placeholder.svg\';" />' +
                '<div>' +
                  '<h3 class="pf-teacher-name" style="color:' + escHtml(primary) + ';">' + escHtml(t.name) + '</h3>' +
                  '<p class="pf-teacher-subject">' + escHtml(t.subject) + '</p>' +
                '</div>' +
              '</div>' +
              '<span class="pf-teacher-institute">' + escHtml(t.instituteName || 'PaperFlow Academy') + '</span>' +
              '<p class="pf-teacher-headline">' + escHtml(t.heroHeadline || t.heroSubtitle || 'Online classes, timed papers & rankings') + '</p>' +
              '<div class="pf-teacher-actions">' +
                '<a href="' + escHtml(landingHref) + '" class="pf-teacher-btn pf-teacher-btn--outline" style="border-color:' + escHtml(primary) + ';color:' + escHtml(primary) + ';">Visit Page</a>' +
                '<a href="' + escHtml(portalHref) + '" class="pf-teacher-btn pf-teacher-btn--solid" style="background:' + escHtml(primary) + ';">Open Portal</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  async function initPaperFlowTenant() {
    var slug = detectTeacherSlug();
    buildTeacherLinks(slug);
    applyConfig();

    if (slug) {
      try {
        var res = await fetch('/api/teachers/public?slug=' + encodeURIComponent(slug), { cache: 'no-store' });
        if (res.ok) {
          var data = await res.json();
          if (data && data.teacher) {
            renderTeacherBranding(data.teacher);
            return;
          }
        }
      } catch (err) {
        // Fall through to unavailable banner
      }
      var dirSection = document.getElementById('teachers-directory');
      if (dirSection) {
        dirSection.hidden = true;
        dirSection.style.display = 'none';
      }
      showUnavailableBanner(slug);
      return;
    }

    try {
      var listRes = await fetch('/api/teachers/public', { cache: 'no-store' });
      if (listRes.ok) {
        var listData = await listRes.json();
        renderTeachersDirectory(listData && listData.teachers ? listData.teachers : []);
      }
    } catch (err) {
      renderTeachersDirectory([]);
    }
  }

  // Sticky Navbar Scroll Blur State
  var siteHeader = document.getElementById('site-header');
  function updateNavbarScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  updateNavbarScroll();
  window.addEventListener('scroll', updateNavbarScroll, { passive: true });

  // Mobile Hamburger Menu
  var hamburgerBtn = document.getElementById('hamburger-btn');
  var mobileMenu = document.getElementById('mobile-menu');

  function closeMobileMenu() {
    if (!mobileMenu || !hamburgerBtn) return;
    mobileMenu.classList.remove('is-open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  }

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.toggle('is-open');
      hamburgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Active Nav Tab State
  var allNavLinks = document.querySelectorAll('.nav-link');
  allNavLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      var target = link.getAttribute('data-nav');
      if (!target) return;
      allNavLinks.forEach(function (item) {
        item.classList.toggle('is-active', item.getAttribute('data-nav') === target);
      });
      closeMobileMenu();
    });
  });

  // Lightweight Modal for About / Contact & Portal Link Handling
  var modalBackdrop = document.getElementById('info-modal-backdrop');
  var modalTitle = document.getElementById('info-modal-title');
  var modalBody = document.getElementById('info-modal-body');
  var modalClose = document.getElementById('info-modal-close');

  function openModal(title, htmlContent) {
    if (!modalBackdrop || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    bindContactCopyButton();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', function (e) {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
      closeMobileMenu();
    }
  });

  function bindContactCopyButton() {
    var copyBtn = document.getElementById('contact-copy-btn');
    var copyLabel = document.getElementById('contact-copy-label');
    var phoneToCopy = (window.SITE_CONFIG && window.SITE_CONFIG.phone) || '';
    if (!copyBtn || !copyLabel || !phoneToCopy) return;
    var resetTimer = null;
    copyBtn.addEventListener('click', async function () {
      var copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(phoneToCopy);
          copied = true;
        } catch (_) {}
      }
      if (!copied) {
        try {
          var ta = document.createElement('textarea');
          ta.value = phoneToCopy;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          copied = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (_) {}
      }
      if (copied) {
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Copied!';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyLabel.textContent = 'Copy Number';
        }, 2000);
      }
    });
  }

  function openContactNumberModal() {
    var cfg = window.SITE_CONFIG || {};
    var phone = String(cfg.phone || '').trim();
    var waUrl = String(cfg.whatsappUrl || '').trim();
    if (!phone) {
      openModal(
        'Contact & Portal Access',
        '<div class="contact-number-card">' +
          '<p class="contact-number-label">' + escHtml(SITE_CONFIG.teacherName) + '</p>' +
          '<p style="margin:0;color:var(--muted);font-size:0.9rem;">Sign in to the Student Portal or browse active teachers on PaperFlow.</p>' +
          '<div class="contact-number-actions">' +
            '<a href="' + escHtml(SITE_CONFIG.links.signIn) + '" class="contact-action-btn contact-action-btn--call">Open Student Portal</a>' +
          '</div>' +
        '</div>'
      );
      return;
    }

    var tel = phone.replace(/\s+/g, '');
    openModal(
      'Contact Details',
      '<div class="contact-number-card">' +
        '<p class="contact-number-label">' + escHtml(SITE_CONFIG.teacherName) + ' — Class Inquiries</p>' +
        '<a href="tel:' + escHtml(tel) + '" class="contact-number-value">' + escHtml(phone) + '</a>' +
        '<div class="contact-number-actions">' +
          '<a href="tel:' + escHtml(tel) + '" class="contact-action-btn contact-action-btn--call"><span>Call</span></a>' +
          (waUrl
            ? '<a href="' + escHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="contact-action-btn contact-action-btn--wa"><span>WhatsApp</span></a>'
            : '') +
          '<button type="button" id="contact-copy-btn" class="contact-action-btn contact-action-btn--copy"><span id="contact-copy-label">Copy Number</span></button>' +
        '</div>' +
      '</div>'
    );
  }

  async function navigateToPortal(url, fallbackTitle, fallbackDescription) {
    var baseUrl = url.split('?')[0].split('#')[0];
    try {
      var res = await fetch(baseUrl, { method: 'HEAD', cache: 'no-store' });
      if (res.ok) {
        window.location.href = url;
        return;
      }
    } catch (_) {}

    openModal(
      fallbackTitle,
      '<p>' + escHtml(fallbackDescription) + '</p>' +
      '<p>Portal route: <code>' + escHtml(baseUrl) + '</code></p>'
    );
  }

  document.querySelectorAll('[data-portal-action]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      closeMobileMenu();
      var action = el.getAttribute('data-portal-action');
      if (action === 'signin') {
        navigateToPortal(SITE_CONFIG.links.signIn, 'Student Portal Sign In', 'Sign in to access your classes and online exams.');
      } else if (action === 'modules') {
        navigateToPortal(SITE_CONFIG.links.classModules, 'Class Modules', 'Open recorded lessons, study guides, and live classes.');
      } else if (action === 'exams') {
        navigateToPortal(SITE_CONFIG.links.onlineExams, 'Online Exams', 'Attempt timed online MCQs and PDF question papers.');
      } else if (action === 'portal') {
        navigateToPortal(SITE_CONFIG.links.studentPortal, 'Student Portal', 'View exam marks, progress, and downloadable notes.');
      }
    });
  });

  document.querySelectorAll('[data-link="enrol"]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var href = SITE_CONFIG.links.enrol;
      if (!href || href.charAt(0) === '#') {
        e.preventDefault();
        closeMobileMenu();
        openContactNumberModal();
      }
    });
  });

  document.querySelectorAll('[data-nav="about"]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var aboutSection = document.getElementById('about');
      if (aboutSection) {
        e.preventDefault();
        aboutSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  document.querySelectorAll('[data-nav="contact"]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      closeMobileMenu();
      openContactNumberModal();
    });
  });

  initPaperFlowTenant();
})();
