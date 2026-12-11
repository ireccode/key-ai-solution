(function attachIndustryContent(root, factory) {
  const api = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.IndustryContent = api;
  }
})(typeof globalThis === 'object' ? globalThis : this, function createIndustryContent() {
  const variants = {
    neutral: {
      label: 'All industries',
      headline: 'Key AI Solutions for Business Growth',
      supportingCopy: 'Unlock potential with safe, responsible, and powerful AI solutions tailored to your business needs.',
      benefits: [
        'AI strategy aligned to business goals',
        'Custom agents and automation pipelines',
        'Analytics, security and 850+ integrations',
      ],
      ctaLabel: 'Key AI Orchestrator',
      ctaUrl: 'https://orchestrator.keyaisolution.com/l/a9VofTRT1yQhQyBqSAJo/home',
      heroAssets: {
        background: null,
        subject: 'images/logo.webp',
        mobile: 'images/logo.webp',
      },
    },
    property: {
      label: 'Property Management',
      headline: 'Never miss an enquiry, inspection or maintenance request.',
      supportingCopy: 'Capture and qualify enquiries, follow up with prospects, and arrange property inspections.',
      benefits: [
        'Capture and qualify property enquiries',
        'Follow up with prospects through the CRM',
        'Arrange property inspections or showings',
      ],
      ctaLabel: 'See LeadStack',
      ctaUrl: 'https://app.keyaisolution.com/l/uzw5LNpMphHxIUbzsYgX/leadstack',
      heroAssets: {
        background: 'assets/hero/kao-property-management-bg-only.webp',
        subject: 'assets/hero/kao-property-management-subject.webp',
        mobile: 'assets/hero/kao-property-management-mobile.webp',
        scrollLayers: {
          all: 'assets/hero/kao-property-management-all.jpeg',
          background: 'assets/hero/kao-property-management-bg-only.jpeg',
          lines: 'assets/hero/kao-property-management-light-line.jpeg',
        },
      },
    },
    automotive: {
      label: 'Automotive',
      headline: 'Turn missed calls into booked jobs.',
      supportingCopy: 'Respond to incoming enquiries, follow up quotes, and schedule appointments and reminders.',
      benefits: [
        'Respond to incoming enquiries',
        'Automate quote follow-up',
        'Schedule appointments and reminders alongside workshop software',
      ],
      ctaLabel: 'See AutoMotoGrow',
      ctaUrl: 'https://app.keyaisolution.com/l/FwAu53UbTSdmtuDujY5V/automotogrow',
      heroAssets: {
        background: 'assets/hero/kao-automotive-bg.webp',
        subject: 'assets/hero/kao-automotive-subject.webp',
        mobile: 'assets/hero/kao-automotive-mobile.webp',
        scrollLayers: {
          lines: 'assets/hero/kao-automotive-light-lines.jpeg',
          composite: 'assets/hero/kao-automotive-all.jpeg',
        },
      },
    },
    construction: {
      label: 'Construction',
      headline: 'Quotes, follow-ups and site admin handled while you build.',
      supportingCopy: 'Capture customer details, track job stages and follow-up tasks, and organise site visits.',
      benefits: [
        'Capture enquiries and customer details',
        'Track job stages and follow-up tasks',
        'Organise site visits while working alongside existing systems',
      ],
      ctaLabel: 'See the Construction stack',
      ctaUrl: 'https://app.keyaisolution.com/l/zwSo4Dhsh6BkYxodmIO3/construction',
      heroAssets: {
        background: 'assets/hero/kao-construction-bg.webp',
        subject: 'assets/hero/kao-construction-subject.webp',
        mobile: 'assets/hero/kao-construction-mobile.webp',
        scrollLayers: {
          all: 'assets/hero/kao-construction-all.jpeg',
          background: 'assets/hero/kao-construction-bg.jpeg',
          lines: 'assets/hero/kao-construction-light-line.jpeg',
        },
      },
    },
  };

  for (const variant of Object.values(variants)) {
    Object.freeze(variant.benefits);
    if (variant.heroAssets.scrollLayers) Object.freeze(variant.heroAssets.scrollLayers);
    Object.freeze(variant.heroAssets);
    Object.freeze(variant);
  }
  Object.freeze(variants);

  function stateFromHash(hash) {
    if (typeof hash !== 'string') return 'neutral';
    let fragment = hash.trim().replace(/^#/, '');
    try {
      fragment = decodeURIComponent(fragment);
    } catch {
      return 'neutral';
    }
    const state = fragment.toLowerCase();
    return Object.prototype.hasOwnProperty.call(variants, state) && state !== 'neutral'
      ? state
      : 'neutral';
  }

  function hashForState(state) {
    return state === 'property' || state === 'automotive' || state === 'construction'
      ? `#${state}`
      : '#home';
  }

  return Object.freeze({ variants, stateFromHash, hashForState });
});
