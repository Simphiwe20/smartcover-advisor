const fs = require('fs');
const path = require('path');

const loadRules = () => {
  const p = path.join(__dirname, '..', 'configs', 'underwritingRules.json');
  return JSON.parse(fs.readFileSync(p));
};

exports.evaluateRiskAndPremium = (product, data) => {
  const rules = loadRules();
  const age = data.age || 30;
  let factor = 1.0;
  let reasons = [];

  const ageFactors = rules.ageFactor || [];
  const found = ageFactors.find(a => age >= a.min && age <= a.max);
  if (found) {
    factor *= found.factor;
    reasons.push(`Age factor ${found.factor}`);
  }

  if (product.conditions?.dependents && data.dependents) {
    reasons.push('Dependents condition matched');
  }

  const estimatedPremium = Math.round((product.basePremium || 0) * factor);

  let riskLevel = 'Low';
  if (factor > 1.15) riskLevel = 'High';
  else if (factor > 1.02) riskLevel = 'Medium';

  return {
    estimatedPremium,
    riskLevel,
    explanation: reasons.join('; ') || 'Matches basic product rules.'
  };
};
