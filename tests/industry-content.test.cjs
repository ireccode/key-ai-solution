const test = require('node:test');
const assert = require('node:assert/strict');
const {
  variants,
  stateFromHash,
  hashForState,
} = require('../js/industry-content.js');

const expected = {
  neutral: {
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

test('exposes the four approved content states without changing their copy or destinations', () => {
  assert.deepEqual(Object.keys(variants).sort(), Object.keys(expected).sort());

  for (const [state, want] of Object.entries(expected)) {
    assert.equal(variants[state].headline, want.headline, `${state} headline`);
    assert.equal(variants[state].supportingCopy, want.supportingCopy, `${state} supporting copy`);
    assert.deepEqual(variants[state].benefits, want.benefits, `${state} benefits`);
    assert.equal(variants[state].ctaLabel, want.ctaLabel, `${state} CTA label`);
    assert.equal(variants[state].ctaUrl, want.ctaUrl, `${state} CTA destination`);
    assert.deepEqual(variants[state].heroAssets, want.heroAssets, `${state} hero asset delivery map`);
  }
});

test('maps industry hashes to their matching state', () => {
  assert.equal(stateFromHash('#property'), 'property');
  assert.equal(stateFromHash('#automotive'), 'automotive');
  assert.equal(stateFromHash('#construction'), 'construction');
});

test('uses the neutral state for home, empty, ordinary-anchor and unknown hashes', () => {
  for (const hash of ['', '#home', '#about', '#faq', '#not-an-industry', undefined, null]) {
    assert.equal(stateFromHash(hash), 'neutral', `hash ${String(hash)}`);
  }
});

test('normalizes valid state names into the industry hash destinations', () => {
  assert.equal(hashForState('property'), '#property');
  assert.equal(hashForState('automotive'), '#automotive');
  assert.equal(hashForState('construction'), '#construction');
  assert.equal(hashForState('neutral'), '#home');
});

test('keeps the state data and nested benefit and asset collections immutable', () => {
  assert.equal(Object.isFrozen(variants), true);
  for (const variant of Object.values(variants)) {
    assert.equal(Object.isFrozen(variant), true);
    assert.equal(Object.isFrozen(variant.benefits), true);
    assert.equal(Object.isFrozen(variant.heroAssets), true);
    if (variant.heroAssets.scrollLayers) assert.equal(Object.isFrozen(variant.heroAssets.scrollLayers), true);
  }
});
