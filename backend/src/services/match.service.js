const fs = require('fs');
const path = require('path');
const UnderwritingService = require('./underwriting.service');

const loadConfig = () => {
  const cfgPath = path.join(__dirname, '..', 'configs', 'products.json');
  return JSON.parse(fs.readFileSync(cfgPath));
};

exports.runMatch = async (input) => {
  const data = {
    travels: !!input.travels,
    homeOwner: !!input.homeOwner,
    dependents: !!input.dependents,
    age: input.age ? Number(input.age) : null
  };

  const products = loadConfig();

  const matches = products.filter(p => {
    const cond = p.conditions || {};
    if ('travels' in cond && cond.travels !== data.travels) return false;
    if ('homeOwner' in cond && cond.homeOwner !== data.homeOwner) return false;
    if ('dependents' in cond && cond.dependents !== data.dependents) return false;
    return true;
  });

  const picked = matches.length ? matches[0] : { id: 'no_match', name: 'No suitable product', basePremium: 0 };

  const underwrite = UnderwritingService.evaluateRiskAndPremium(picked, data);

  return {
    recommendedProduct: picked.name,
    productId: picked.id,
    basePremium: picked.basePremium,
    estimatedPremium: underwrite.estimatedPremium,
    riskLevel: underwrite.riskLevel,
    explanation: underwrite.explanation
  };
};
