// Accessible native range controls backed by the preserved calculator formula.
document.addEventListener('DOMContentLoaded', function () {
  const sliders = [...document.querySelectorAll('input.calculator-slider[type="range"]')];
  const outputIds = {
    totalHoursSaved: 'total-hours-saved', monthlyValue: 'monthly-value',
    yearlyValue: 'yearly-value', roi: 'roi-value',
  };
  function readValues() {
    return Object.fromEntries(sliders.map((slider) => [slider.id, Number(slider.value)]));
  }
  function render() {
    sliders.forEach((slider) => {
      const label = slider.closest('.calculator-item')?.querySelector('.calculator-item-value');
      if (label) label.textContent = slider.id === 'hourly-value' ? `$${slider.value}` : `${slider.value} hours`;
      slider.setAttribute('aria-valuetext', slider.id === 'hourly-value' ? `$${slider.value} per hour` : `${slider.value} hours per month`);
    });
    const result = CalculatorMath.calculateSavings(readValues());
    document.getElementById(outputIds.totalHoursSaved).textContent = `${result.totalHoursSaved} hours`;
    document.getElementById(outputIds.monthlyValue).textContent = `$${result.monthlyValue.toLocaleString()}`;
    document.getElementById(outputIds.yearlyValue).textContent = `$${result.yearlyValue.toLocaleString()}`;
    document.getElementById(outputIds.roi).textContent = `${result.roi}%`;
  }
  sliders.forEach((slider) => slider.addEventListener('input', render));
  render();
});
