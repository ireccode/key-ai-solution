const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateSavings } = require('../js/calculator-math.js');

const defaults = {
  'automotogrow-automation': 60,
  'inbox-classification': 5,
  'email-followups': 5,
  'lead-qualification': 5,
  'invoice-processing': 5,
  'document-onboarding': 5,
  'document-management': 5,
  'knowledge-base': 5,
  'lead-generation': 5,
  'content-generation': 5,
  'ultimate-assistant': 5,
  'hourly-value': 50,
};

test('preserves the current default savings, value, yearly value, and ROI', () => {
  assert.deepEqual(calculateSavings(defaults), {
    totalHoursSaved: 94,
    monthlyValue: 4700,
    yearlyValue: 56400,
    roi: 564,
  });
});

test('returns zero value when all inputs are zero', () => {
  const zero = Object.fromEntries(Object.keys(defaults).map((key) => [key, 0]));
  assert.deepEqual(calculateSavings(zero), {
    totalHoursSaved: 0,
    monthlyValue: 0,
    yearlyValue: 0,
    roi: 0,
  });
});

test('preserves current maximum inputs and annual plan ROI calculation', () => {
  const max = {
    'automotogrow-automation': 160,
    'inbox-classification': 40,
    'email-followups': 40,
    'lead-qualification': 40,
    'invoice-processing': 40,
    'document-onboarding': 40,
    'document-management': 40,
    'knowledge-base': 40,
    'lead-generation': 40,
    'content-generation': 40,
    'ultimate-assistant': 40,
    'hourly-value': 500,
  };
  assert.deepEqual(calculateSavings(max), {
    totalHoursSaved: 464,
    monthlyValue: 232000,
    yearlyValue: 2784000,
    roi: 27840,
  });
});
