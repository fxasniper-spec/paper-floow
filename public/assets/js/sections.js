/**
 * PaperFlow — Landing Page Sections, Contact & Animation Controller
 */
(function () {
  'use strict';

  function buildLandingConfig() {
    var shared = window.SITE_CONFIG || {};
    var fpLinks = (window.FRONTPAGE_CONFIG && window.FRONTPAGE_CONFIG.links) || {};
    return {
      whatsappNumber: shared.whatsappNumber || '',
      whatsappMessage: 'Hello, I would like to inquire about classes on PaperFlow.',
      contact: {
        phone: shared.phone || '',
        email: shared.email || '',
        location: shared.location || 'Sri Lanka · Online & Islandwide Tuition'
      },
      social: {
        facebook: shared.facebookUrl || '',
        youtube: shared.youtubeUrl || '',
        whatsapp: shared.whatsappUrl || ''
      },
      links: {
        signIn: fpLinks.signIn || '/portal/index.html',
        teacherSignIn: fpLinks.teacherSignIn || '/portal/index.html?login=teacher',
        classModules: fpLinks.classModules || '/portal/index.html?section=modules',
        onlineExams: fpLinks.onlineExams || '/portal/index.html?section=exams',
        studentPortal: fpLinks.studentPortal || '/portal/index.html?section=portal',
        enrol: '#enrol'
      }
    };
  }

  function hydrateEditableLinks() {
    var LANDING_CONFIG = buildLandingConfig();
    window.LANDING_CONFIG = LANDING_CONFIG;

    var waUrl = '';
    if (LANDING_CONFIG.social.whatsapp) {
      waUrl = LANDING_CONFIG.social.whatsapp;
    } else if (LANDING_CONFIG.whatsappNumber) {
      waUrl =
        'https://wa.me/' +
        LANDING_CONFIG.whatsappNumber +
        '?text=' +
        encodeURIComponent(LANDING_CONFIG.whatsappMessage);
    }

    document.querySelectorAll('[data-whatsapp-link]').forEach(function (el) {
      if (waUrl) {
        el.setAttribute('href', waUrl);
        el.hidden = false;
        el.style.display = '';
      } else {
        el.hidden = true;
        el.style.display = 'none';
      }
    });

    var phoneEl = document.querySelector('[data-contact="phone"]');
    if (phoneEl) {
      var phoneRow = phoneEl.closest('.footer-contact-item');
      if (LANDING_CONFIG.contact.phone) {
        phoneEl.textContent = LANDING_CONFIG.contact.phone;
        if (phoneRow) {
          phoneRow.hidden = false;
          phoneRow.style.display = '';
        }
      } else {
        phoneEl.textContent = '';
        if (phoneRow) {
          phoneRow.hidden = true;
          phoneRow.style.display = 'none';
        }
      }
    }

    var emailEl = document.querySelector('[data-contact="email"]');
    if (emailEl) {
      var emailRow = emailEl.closest('.footer-contact-item');
      if (LANDING_CONFIG.contact.email) {
        emailEl.textContent = LANDING_CONFIG.contact.email;
        if (emailRow) {
          emailRow.hidden = false;
          emailRow.style.display = '';
        }
      } else {
        emailEl.textContent = '';
        if (emailRow) {
          emailRow.hidden = true;
          emailRow.style.display = 'none';
        }
      }
    }

    var locEl = document.querySelector('[data-contact="location"]');
    if (locEl) locEl.textContent = LANDING_CONFIG.contact.location;

    var fbEl = document.querySelector('[data-social="facebook"]');
    if (fbEl) {
      if (LANDING_CONFIG.social.facebook) {
        fbEl.setAttribute('href', LANDING_CONFIG.social.facebook);
        fbEl.hidden = false;
        fbEl.style.display = '';
      } else {
        fbEl.hidden = true;
        fbEl.style.display = 'none';
      }
    }

    var ytEl = document.querySelector('[data-social="youtube"]');
    if (ytEl) {
      if (LANDING_CONFIG.social.youtube) {
        ytEl.setAttribute('href', LANDING_CONFIG.social.youtube);
        ytEl.hidden = false;
        ytEl.style.display = '';
      } else {
        ytEl.hidden = true;
        ytEl.style.display = 'none';
      }
    }

    document.querySelectorAll('[data-section-portal]').forEach(function (el) {
      var target = el.getAttribute('data-section-portal');
      var url = LANDING_CONFIG.links[target] || LANDING_CONFIG.links.signIn;
      el.setAttribute('href', url);
    });
  }

  function initScrollReveal() {
    var revealEls = document.querySelectorAll('.scroll-reveal');
    if (!revealEls.length) return;

    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initFaqAccordion() {
    var faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(function (item) {
      var trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', function () {
        var isAlreadyOpen = item.classList.contains('is-open');
        var groupContainer = item.closest('.pf-saas-faq-list, .faq-list') || document;
        groupContainer.querySelectorAll('.faq-item').forEach(function (other) {
          other.classList.remove('is-open');
          var otherBtn = other.querySelector('.faq-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });
        if (!isAlreadyOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  function initBackToTop() {
    var btn = document.getElementById('back-to-top-btn');
    if (!btn) return;

    function updateVisibility() {
      if (window.scrollY > 420) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  window.__paperflowUpdateSections = hydrateEditableLinks;

  hydrateEditableLinks();
  initScrollReveal();
  initFaqAccordion();
  initBackToTop();
})();
