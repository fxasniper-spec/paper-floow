/* ==========================================================================
   PAPERFLOW — SHARED SITE CONFIGURATION
   Centralized source of truth for platform defaults and per-teacher tenant
   theming across the public landing page and portal.
   ========================================================================== */
(function (global) {
  'use strict';

  var DEFAULT_PRIMARY = '#1F3D2B';
  var DEFAULT_ACCENT = '#C9953A';

  function isValidHexColor(value) {
    return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
  }

  function shiftHex(hex, amount) {
    if (!isValidHexColor(hex)) return hex;
    var num = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amount));
    var g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amount));
    var b = Math.max(0, Math.min(255, (num & 255) + amount));
    return (
      '#' +
      [r, g, b]
        .map(function (c) {
          return c.toString(16).padStart(2, '0');
        })
        .join('')
    );
  }

  function hexToRgba(hex, alpha) {
    if (!isValidHexColor(hex)) return 'rgba(31, 61, 43, ' + alpha + ')';
    var num = parseInt(hex.slice(1), 16);
    var r = (num >> 16) & 255;
    var g = (num >> 8) & 255;
    var b = num & 255;
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function sanitizeUrl(url) {
    if (typeof url !== 'string') return '';
    var trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.indexOf('..') !== -1) return '';
    if (/^(https?:\/\/|\/assets\/)/i.test(trimmed)) return trimmed;
    return '';
  }

  function digitsOnly(phone) {
    return String(phone || '').replace(/\D+/g, '');
  }

  var SITE_CONFIG = {
    supabase: {
      url: 'https://ambzljoujgrubdzydyhs.supabase.co',
      publishableKey: 'sb_publishable_OpNR3OJm2-tl1zu1J8ZzuQ_PXWrXvQz'
    },
    platformName: 'PaperFlow',
    teacherSlug: '',
    teacherId: '',
    teacherName: 'PaperFlow',
    teacherNameEn: 'PaperFlow Educator',
    brandName: 'PaperFlow | Online Examination Platform',
    brandShort: 'PaperFlow',
    subject: 'Multi-Tenant Online Exam Platform',
    subjectEn: 'Online Classes & Examinations',
    courseTitle: 'Smart Online Classes & Exam Portal',
    tagline: 'Multi-Tenant Online Examination & Tuition Platform for Sri Lanka',
    academicYear: '2026–2028 A/L',

    phone: '',
    phoneIntl: '',
    whatsappNumber: '',
    whatsappUrl: '',
    email: '',
    facebookUrl: '',
    youtubeUrl: '',
    websiteUrl: '',

    institutes: ['Online Classes', 'Tuition Institutes'],
    location: 'Sri Lanka · Online & Islandwide Tuition',

    monogramLeft: 'P',
    monogramRight: '',

    portalPhoto: '/assets/teacher-placeholder.svg',
    heroCutoutPhoto: '/assets/teacher-placeholder.svg',
    logoUrl: '',
    fallbackPhoto: '/assets/teacher-placeholder.svg',

    theme: {
      cream: '#FBF7EC',
      cream2: '#F3EEDC',
      paper: '#FFFDF7',
      green900: DEFAULT_PRIMARY,
      green700: shiftHex(DEFAULT_PRIMARY, 24),
      green500: '#5B7355',
      green100: '#E4EBDD',
      gold: DEFAULT_ACCENT,
      goldSoft: '#F1E2BE',
      text: '#1F2A24',
      muted: '#6B7568'
    }
  };

  function applyThemeColors(primaryColor, accentColor) {
    var primary = isValidHexColor(primaryColor) ? primaryColor.trim() : DEFAULT_PRIMARY;
    var accent = isValidHexColor(accentColor) ? accentColor.trim() : DEFAULT_ACCENT;
    var primaryMid = shiftHex(primary, 22);
    var primaryDark = shiftHex(primary, -18);
    var accentHover = shiftHex(accent, -16);
    var accentSoft = hexToRgba(accent, 0.16);

    SITE_CONFIG.theme.green900 = primary;
    SITE_CONFIG.theme.green700 = primaryMid;
    SITE_CONFIG.theme.gold = accent;

    if (typeof document !== 'undefined' && document.documentElement) {
      var rootStyle = document.documentElement.style;
      rootStyle.setProperty('--green-900', primary);
      rootStyle.setProperty('--deep-green', primary);
      rootStyle.setProperty('--green-700', primaryMid);
      rootStyle.setProperty('--mid-green', primaryMid);
      rootStyle.setProperty('--green', primary);
      rootStyle.setProperty('--navy', primary);
      rootStyle.setProperty('--teal', primaryMid);
      rootStyle.setProperty('--gold', accent);
      rootStyle.setProperty('--yellow', accent);
      rootStyle.setProperty('--gold-soft', accentSoft);
      rootStyle.setProperty('--pf-primary', primary);
      rootStyle.setProperty('--pf-primary-mid', primaryMid);
      rootStyle.setProperty('--pf-primary-dark', primaryDark);
      rootStyle.setProperty('--pf-accent', accent);
      rootStyle.setProperty('--pf-accent-hover', accentHover);
      rootStyle.setProperty('--pf-accent-soft', accentSoft);
    }
  }

  function applyPaperFlowTeacherConfig(teacher) {
    if (!teacher || typeof teacher !== 'object') return SITE_CONFIG;

    var name = String(teacher.name || '').trim() || 'PaperFlow Educator';
    var subject = String(teacher.subject || '').trim() || 'Online Classes';
    var institute = String(teacher.instituteName || '').trim() || 'PaperFlow Academy';
    var phone = String(teacher.phone || '').trim();
    var waDigits = digitsOnly(phone);
    if (waDigits.indexOf('0') === 0 && waDigits.length === 10) {
      waDigits = '94' + waDigits.slice(1);
    }
    var photoUrl = sanitizeUrl(teacher.photoUrl) || '/assets/teacher-placeholder.svg';
    var logoUrl = sanitizeUrl(teacher.logoUrl);
    var headline = String(teacher.heroHeadline || '').trim() || subject;
    var subtitle = String(teacher.heroSubtitle || '').trim() || (institute + ' · ' + name);

    SITE_CONFIG.teacherId = String(teacher.id || '').trim();
    SITE_CONFIG.teacherSlug = String(teacher.slug || '').trim().toLowerCase();
    SITE_CONFIG.teacherName = name;
    SITE_CONFIG.teacherNameEn = name;
    SITE_CONFIG.brandName = name + ' | ' + institute + ' · PaperFlow';
    SITE_CONFIG.brandShort = name;
    SITE_CONFIG.subject = subject;
    SITE_CONFIG.subjectEn = subject;
    SITE_CONFIG.courseTitle = headline;
    SITE_CONFIG.tagline = subtitle;
    SITE_CONFIG.phone = phone;
    SITE_CONFIG.phoneIntl = phone;
    SITE_CONFIG.whatsappNumber = waDigits;
    SITE_CONFIG.whatsappUrl = waDigits ? 'https://wa.me/' + waDigits : '';
    SITE_CONFIG.institutes = institute ? [institute] : ['PaperFlow Academy'];
    SITE_CONFIG.location = institute + ' · ' + subject;
    SITE_CONFIG.monogramLeft = name.charAt(0).toUpperCase() || 'P';
    SITE_CONFIG.portalPhoto = photoUrl;
    SITE_CONFIG.heroCutoutPhoto = photoUrl;
    SITE_CONFIG.logoUrl = logoUrl;

    applyThemeColors(teacher.primaryColor, teacher.accentColor);
    global.__paperflowTeacher = teacher;
    return SITE_CONFIG;
  }

  /* ========================================================================
     EDITABLE PRICING PACKAGES (Change placeholder LKR prices & features here)
     ======================================================================== */
  var PAPERFLOW_PRICING_PLANS = [
    {
      id: 'Starter',
      name: 'Starter',
      priceLkr: 'LKR 4,900',
      period: '/ month',
      audience: 'For individual school & tuition teachers',
      popular: false,
      features: [
        'Dedicated /t/your-name teacher page & portal',
        'Up to 150 active students',
        'Timed MCQ papers & PDF exam workflows',
        'Automatic marks & student result history'
      ],
      ctaLabel: 'Select Starter'
    },
    {
      id: 'Pro',
      name: 'Pro',
      priceLkr: 'LKR 9,900',
      period: '/ month',
      audience: 'Most popular for A/L & O/L tuition classes',
      popular: true,
      features: [
        'Everything in Starter + custom logo & theme colors',
        'Up to 600 active students & CSV bulk import',
        'Automatic district, island & institute rankings',
        'Branded PNG rank cards & PDF result exports'
      ],
      ctaLabel: 'Select Pro'
    },
    {
      id: 'Institute',
      name: 'Institute',
      priceLkr: 'LKR 24,500',
      period: '/ month',
      audience: 'For multi-teacher tuition institutes & schools',
      popular: false,
      features: [
        'Unlimited teachers with separate branded portals',
        'Central Main Admin console to manage all educators',
        'Multi-batch & branch student management',
        'Backup tools & priority WhatsApp onboarding'
      ],
      ctaLabel: 'Select Institute'
    }
  ];

  global.SITE_CONFIG = SITE_CONFIG;
  global.PAPERFLOW_PRICING_PLANS = PAPERFLOW_PRICING_PLANS;
  global.applyPaperFlowTeacherTheme = applyThemeColors;
  global.applyPaperFlowTeacherConfig = applyPaperFlowTeacherConfig;
})(window);
