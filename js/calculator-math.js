(function attachCalculatorMath(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CalculatorMath = api;
})(typeof globalThis === 'object' ? globalThis : this, function createCalculatorMath() {
  const efficiencyFactors = Object.freeze({
    'automotogrow-automation': 0.9,
    'inbox-classification': 0.8,
    'email-followups': 0.85,
    'lead-qualification': 0.75,
    'invoice-processing': 0.9,
    'document-onboarding': 0.7,
    'document-management': 0.8,
    'knowledge-base': 0.85,
    'lead-generation': 0.7,
    'content-generation': 0.75,
    'ultimate-assistant': 0.9,
  });
  const annualPlanCost = 10000;
  function calculateSavings(values) {
    let totalHoursSaved = 0;
    for (const [key, factor] of Object.entries(efficiencyFactors)) {
      totalHoursSaved += (Number(values?.[key]) || 0) * factor;
    }
    totalHoursSaved = Math.round(totalHoursSaved);
    const monthlyValue = totalHoursSaved * (Number(values?.['hourly-value']) || 0);
    const yearlyValue = monthlyValue * 12;
    const roi = Math.round((yearlyValue / annualPlanCost) * 100);
    return Object.freeze({ totalHoursSaved, monthlyValue, yearlyValue, roi });
  }
  return Object.freeze({ calculateSavings, efficiencyFactors, annualPlanCost });
});
