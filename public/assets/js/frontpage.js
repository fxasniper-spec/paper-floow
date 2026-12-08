/**
 * PaperFlow — SaaS Landing Page & Dedicated Teacher View Controller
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
    subtitle: shared.tagline || 'Online Examination & Tuition Platform',
    links: {
      signIn: '/portal/index.html',
      teacherSignIn: '/portal/index.html?login=teacher',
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
    SITE_CONFIG.links.teacherSignIn = '/portal/index.html' + prefix + joiner + 'login=teacher';
    SITE_CONFIG.links.classModules = '/portal/index.html' + prefix + joiner + 'section=modules';
    SITE_CONFIG.links.onlineExams = '/portal/index.html' + prefix + joiner + 'section=exams';
    SITE_CONFIG.links.studentPortal = '/portal/index.html' + prefix + joiner + 'section=portal';
    SITE_CONFIG.links.superAdmin = '/portal/index.html?mode=super-admin';
  }

  function applyConfig() {
    var scope = document.getElementById('pf-teacher-view') || document;
    scope.querySelectorAll('[data-config="brand-name"]').forEach(function (el) {
      el.textContent = SITE_CONFIG.teacherName;
    });
    scope.querySelectorAll('[data-link="signin"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.signIn);
    });
    scope.querySelectorAll('[data-link="modules"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.classModules);
    });
    scope.querySelectorAll('[data-link="exams"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.onlineExams);
    });
    scope.querySelectorAll('[data-link="portal"]').forEach(function (el) {
      el.setAttribute('href', SITE_CONFIG.links.studentPortal);
    });
    scope.querySelectorAll('[data-section-portal]').forEach(function (el) {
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
        "'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='Plus Jakarta Sans,Arial,sans-serif' font-weight='800' font-size='28' fill='" +
        a +
        "'%3E" +
        encodeURIComponent(safeLetter) +
        '%3C/text%3E%3C/svg%3E'
    );
  }

  /* ========================================================================
     1. PaperFlow SaaS Landing Page Interactions (Main Page /)
     ======================================================================== */
  function renderPricingPlans() {
    var plans = window.PAPERFLOW_PRICING_PLANS;
    var grid = document.getElementById('pf-pricing-grid');
    if (!grid || !Array.isArray(plans) || !plans.length) return;

    var checkSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>';

    grid.innerHTML = plans
      .map(function (plan) {
        var featuredClass = plan.popular ? ' pf-saas-price-card--featured' : '';
        var tagHtml = plan.popular ? '<span class="pf-saas-price-tag">Recommended</span>' : '';
        var featuresHtml = (plan.features || [])
          .map(function (feat) {
            return '<li>' + checkSvg + '<span>' + escHtml(feat) + '</span></li>';
          })
          .join('');

        return (
          '<article class="pf-saas-price-card' + featuredClass + '">' +
            '<div class="pf-saas-price-head">' +
              '<h3 class="pf-saas-price-name">' + escHtml(plan.name) + '</h3>' +
              tagHtml +
            '</div>' +
            '<p class="pf-saas-price-audience">' + escHtml(plan.audience) + '</p>' +
            '<div class="pf-saas-price-amount">' +
              '<span class="pf-saas-price-value">' + escHtml(plan.priceLkr) + '</span>' +
              '<span class="pf-saas-price-period">' + escHtml(plan.period || '/ month') + '</span>' +
            '</div>' +
            '<ul class="pf-saas-price-features">' + featuresHtml + '</ul>' +
            '<button type="button" class="pf-saas-price-btn" data-select-plan="' + escHtml(plan.id || plan.name) + '">' +
              escHtml(plan.ctaLabel || ('Select ' + plan.name)) +
            '</button>' +
          '</article>'
        );
      })
      .join('');

    var planSelect = document.getElementById('inq-plan');
    if (planSelect) {
      var prev = planSelect.value;
      planSelect.innerHTML = plans
        .map(function (p) {
          var id = String(p.id || p.name);
          return '<option value="' + escHtml(id) + '">' + escHtml(p.name + ' (' + p.priceLkr + ' ' + (p.period || '/ month') + ')') + '</option>';
        })
        .join('');
      if (prev) planSelect.value = prev;
      else if (plans.some(function (p) { return p.popular; })) {
        planSelect.value = plans.find(function (p) { return p.popular; }).id;
      }
    }

    bindPricingPlanButtons();
  }

  function bindPricingPlanButtons() {
    document.querySelectorAll('[data-select-plan]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var planId = btn.getAttribute('data-select-plan') || 'Pro';
        var selectEl = document.getElementById('inq-plan');
        if (selectEl) {
          selectEl.value = planId;
        }
        var inquiryEl = document.getElementById('inquiry');
        if (inquiryEl) {
          inquiryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        var nameInput = document.getElementById('inq-name');
        if (nameInput) {
          setTimeout(function () {
            nameInput.focus();
          }, 300);
        }
      });
    });
  }

  function initSaasInteractions() {
    // Hero workspace interactive tabs
    var tabBtns = document.querySelectorAll('[data-preview-tab]');
    var tabPanes = document.querySelectorAll('[data-preview-pane]');
    var previewUrl = document.getElementById('pf-preview-url');
    var urlMap = {
      exams: 'paperflow.lk/t/your-name/exams',
      rankings: 'paperflow.lk/t/your-name/rankings',
      branding: 'paperflow.lk/t/your-name'
    };

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-preview-tab');
        tabBtns.forEach(function (other) {
          var active = other.getAttribute('data-preview-tab') === key;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        tabPanes.forEach(function (pane) {
          pane.classList.toggle('is-active', pane.getAttribute('data-preview-pane') === key);
        });
        if (previewUrl && urlMap[key]) {
          previewUrl.textContent = urlMap[key];
        }
      });
    });

    // SaaS mobile drawer
    var saasBurger = document.getElementById('saas-hamburger-btn');
    var saasDrawer = document.getElementById('saas-mobile-menu');
    function closeSaasDrawer() {
      if (!saasDrawer || !saasBurger) return;
      saasDrawer.classList.remove('is-open');
      saasBurger.setAttribute('aria-expanded', 'false');
    }
    if (saasBurger && saasDrawer) {
      saasBurger.addEventListener('click', function () {
        var open = saasDrawer.classList.toggle('is-open');
        saasBurger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.querySelectorAll('[data-saas-mobile-link]').forEach(function (link) {
        link.addEventListener('click', closeSaasDrawer);
      });
    }

    // Onboarding inquiry form submission
    var form = document.getElementById('pf-inquiry-form');
    var feedback = document.getElementById('pf-inquiry-feedback');
    var submitBtn = document.getElementById('pf-inquiry-submit');

    function showFormFeedback(ok, text) {
      if (!feedback) return;
      feedback.hidden = false;
      feedback.className = 'pf-saas-form-msg ' + (ok ? 'pf-saas-form-msg--ok' : 'pf-saas-form-msg--err');
      feedback.textContent = text;
    }

    if (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var name = (document.getElementById('inq-name')?.value || '').trim();
        var phone = (document.getElementById('inq-phone')?.value || '').trim();
        var subject = (document.getElementById('inq-subject')?.value || '').trim();
        var instituteName = (document.getElementById('inq-institute')?.value || '').trim();
        var plan = (document.getElementById('inq-plan')?.value || 'Pro').trim();
        var message = (document.getElementById('inq-message')?.value || '').trim();

        if (name.length < 2) {
          showFormFeedback(false, 'Please enter your name or teacher title.');
          return;
        }
        var digits = phone.replace(/\D+/g, '');
        if (digits.length < 7 || digits.length > 15) {
          showFormFeedback(false, 'Please enter a valid phone or WhatsApp number (e.g. 077 123 4567).');
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Submitting...';
        }

        try {
          var res = await fetch('/api/inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, phone: phone, subject: subject, instituteName: instituteName, plan: plan, message: message })
          });
          var data = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            showFormFeedback(false, data.error || 'Could not submit inquiry. Please try again.');
            return;
          }
          form.reset();
          var planSel = document.getElementById('inq-plan');
          if (planSel) planSel.value = plan;
          showFormFeedback(
            true,
            'Request received for ' + name + ' (' + plan + ' package). You can also add teachers immediately using Main Admin.'
          );
        } catch (err) {
          showFormFeedback(false, 'Network error while sending request. Please try again.');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Portal Request';
          }
        }
      });
    }

    renderPricingPlans();
  }

  function renderTeachersDirectory(teachers) {
    var grid = document.getElementById('pf-teachers-grid');
    if (!grid) return;
    if (!Array.isArray(teachers) || teachers.length === 0) {
      grid.innerHTML =
        '<div style="grid-column:1/-1;background:var(--saas-surface-alt,#F3F4F0);border:1px dashed var(--saas-border,rgba(0,0,0,0.14));border-radius:14px;padding:28px;text-align:center;">' +
          '<h3 style="margin:0 0 8px;color:var(--saas-ink,#141D17);">No active teachers published yet</h3>' +
          '<p style="margin:0 0 16px;color:var(--saas-muted,#526057);">Sign in to <strong>Main Admin</strong> to add your first teacher and preview their dedicated page.</p>' +
          '<a href="/portal/index.html?mode=super-admin" class="pf-saas-btn-primary">Open Main Admin</a>' +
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
                '<a href="' + escHtml(landingHref) + '" class="pf-teacher-btn pf-teacher-btn--outline" style="border-color:' + escHtml(primary) + ';color:' + escHtml(primary) + ';">View Teacher Page</a>' +
                '<a href="' + escHtml(portalHref) + '" class="pf-teacher-btn pf-teacher-btn--solid" style="background:' + escHtml(primary) + ';">Open Portal</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  /* ========================================================================
     2. Dedicated Teacher Portal Landing View (?teacher=slug or /t/slug)
     ======================================================================== */
  function renderTeacherBranding(teacher) {
    if (typeof window.applyPaperFlowTeacherConfig === 'function') {
      window.applyPaperFlowTeacherConfig(teacher);
    }

    var root = document.getElementById('pf-teacher-view');
    if (!root) return;

    var cfg = window.SITE_CONFIG || {};
    var name = teacher.name || cfg.teacherName || 'Educator';
    var subject = teacher.subject || 'Online Classes';
    var institute = teacher.instituteName || 'Academy';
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

    document.title = name + ' | ' + institute;
    updateFavicon(monogram, teacher.primaryColor, teacher.accentColor);

    root.querySelectorAll('[data-teacher-monogram]').forEach(function (el) {
      el.textContent = monogram;
      el.style.display = logoUrl && el.classList.contains('brand-monogram') ? 'none' : '';
    });

    var logoImg = root.querySelector('[data-teacher-logo]');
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

    var eyebrowEl = root.querySelector('[data-teacher-eyebrow]');
    if (eyebrowEl) eyebrowEl.textContent = subject;

    var heroHeadingEl = document.getElementById('hero-heading');
    if (heroHeadingEl) heroHeadingEl.textContent = headline;

    var subjectSpan = root.querySelector('[data-teacher-subject]');
    if (subjectSpan) subjectSpan.textContent = institute;

    var subTextSpan = root.querySelector('[data-teacher-subtitle-text]');
    if (subTextSpan) subTextSpan.textContent = subtitle;

    var phoneLinkEl = root.querySelector('[data-teacher-phone-link]');
    var phoneTextEl = root.querySelector('[data-teacher-phone]');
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

    var instWrap = root.querySelector('[data-teacher-institutes]');
    if (instWrap) {
      instWrap.innerHTML =
        '<span class="institute-badge-pill">' + escHtml(institute) + '</span>' +
        '<span class="institute-badge-pill">' + escHtml(subject) + '</span>';
    }

    var heroPhoto = root.querySelector('[data-teacher-photo]');
    if (heroPhoto) {
      heroPhoto.classList.toggle('is-fallback', photoUrl === '/assets/teacher-placeholder.svg');
      heroPhoto.setAttribute('src', photoUrl);
      heroPhoto.setAttribute('alt', name + ' portrait');
    }

    var aboutPhoto = root.querySelector('[data-teacher-about-photo]');
    if (aboutPhoto) {
      aboutPhoto.classList.toggle('is-fallback', photoUrl === '/assets/teacher-placeholder.svg');
      aboutPhoto.setAttribute('src', photoUrl);
      aboutPhoto.setAttribute('alt', name + ' portrait');
    }

    var aboutName = root.querySelector('[data-teacher-about-name]');
    if (aboutName) aboutName.textContent = name;
    var aboutSub = root.querySelector('[data-teacher-about-sub]');
    if (aboutSub) aboutSub.textContent = subject + ' · ' + institute;
    var aboutBadge = root.querySelector('[data-teacher-about-badge]');
    if (aboutBadge) aboutBadge.textContent = institute;
    var aboutBio = root.querySelector('[data-teacher-about-bio]');
    if (aboutBio) {
      aboutBio.textContent =
        name +
        ' conducts ' +
        subject +
        ' classes at ' +
        institute +
        '. Sign in to the Student Portal to access class modules, timed online MCQ papers, PDF question papers, and live ranking reports.';
    }

    var footerTitle = root.querySelector('[data-teacher-footer-title]');
    if (footerTitle) footerTitle.textContent = name;
    var footerSub = root.querySelector('[data-teacher-footer-sub]');
    if (footerSub) footerSub.textContent = subject + ' · ' + institute;
    var footerDesc = root.querySelector('[data-teacher-footer-desc]');
    if (footerDesc) footerDesc.textContent = subtitle;
    var copyrightEl = root.querySelector('[data-teacher-copyright]');
    if (copyrightEl) copyrightEl.textContent = '\u00A9 ' + name + ' (' + institute + ').';

    applyConfig();
    if (typeof window.__paperflowUpdateSections === 'function') {
      window.__paperflowUpdateSections();
    }
  }

  function showUnavailableBanner(slug) {
    var banner = document.getElementById('pf-unavailable-banner');
    var titleEl = document.getElementById('pf-unavailable-title');
    var descEl = document.getElementById('pf-unavailable-desc');
    var mainEl = document.querySelector('#pf-teacher-view main');
    if (mainEl) {
      mainEl.hidden = true;
      mainEl.style.display = 'none';
    }
    if (titleEl) {
      titleEl.textContent = 'Teacher portal "' + slug + '" is unavailable or inactive';
    }
    if (descEl) {
      descEl.textContent =
        'This teacher page could not be found or has been deactivated. Return to PaperFlow Home to continue.';
    }
    if (banner) {
      banner.hidden = false;
      banner.style.display = 'block';
    }
  }

  function initTeacherViewInteractions() {
    var siteHeader = document.getElementById('site-header');
    function updateNavbarScroll() {
      if (!siteHeader) return;
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    updateNavbarScroll();
    window.addEventListener('scroll', updateNavbarScroll, { passive: true });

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

    var allNavLinks = document.querySelectorAll('#pf-teacher-view .nav-link');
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

    if (modalClose) modalClose.addEventListener('click', closeModal);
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
          'Student Portal Access',
          '<div class="contact-number-card">' +
            '<p class="contact-number-label">' + escHtml(SITE_CONFIG.teacherName) + '</p>' +
            '<p style="margin:0;color:var(--muted);font-size:0.9rem;">Sign in to the Student Portal to view modules, timed papers, and rankings.</p>' +
            '<div class="contact-number-actions">' +
              '<a href="' + escHtml(SITE_CONFIG.links.signIn) + '" class="contact-action-btn contact-action-btn--call">Open Student Portal</a>' +
            '</div>' +
          '</div>'
        );
        return;
      }

      var tel = phone.replace(/\s+/g, '');
      openModal(
        'Class Inquiries',
        '<div class="contact-number-card">' +
          '<p class="contact-number-label">' + escHtml(SITE_CONFIG.teacherName) + '</p>' +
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

    document.querySelectorAll('#pf-teacher-view [data-portal-action]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        closeMobileMenu();
        var action = el.getAttribute('data-portal-action');
        var url = SITE_CONFIG.links.signIn;
        if (action === 'modules') url = SITE_CONFIG.links.classModules;
        else if (action === 'exams') url = SITE_CONFIG.links.onlineExams;
        else if (action === 'portal') url = SITE_CONFIG.links.studentPortal;
        window.location.href = url;
      });
    });

    document.querySelectorAll('#pf-teacher-view [data-nav="about"]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var aboutSection = document.getElementById('about');
        if (aboutSection) {
          e.preventDefault();
          aboutSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    document.querySelectorAll('#pf-teacher-view [data-nav="contact"]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        closeMobileMenu();
        openContactNumberModal();
      });
    });
  }

  async function initPaperFlowPage() {
    var slug = detectTeacherSlug();
    document.documentElement.setAttribute('data-pf-mode', slug ? 'teacher' : 'saas');
    buildTeacherLinks(slug);
    applyConfig();

    if (slug) {
      initTeacherViewInteractions();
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
      showUnavailableBanner(slug);
      return;
    }

    // SaaS Home Mode
    initSaasInteractions();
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

  initPaperFlowPage();
})();
