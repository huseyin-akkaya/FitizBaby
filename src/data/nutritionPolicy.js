// Optional label fields never supply a default for a missing declaration.
export const requiredNutrients = ['calories','protein','carbs','sugar','fat','saturatedFat','salt'];
export const optionalNutrients = ['fiber','transFat'];

export function hasFullNutrition(p) {
  const valid = key => Number.isFinite(p[key]) && p[key] >= 0 && p[key] <= (key==='calories'? 1000 : 100);
  return requiredNutrients.every(valid) &&
    optionalNutrients.every(key=>p[key] == null || valid(key)) &&
    p.sugar <= p.carbs && p.saturatedFat <= p.fat &&
    (p.transFat == null || p.transFat <= p.fat) &&
    (p.serving==='100 g' || p.serving==='100 ml') &&
    Boolean(p.nutritionSource?.url);
}
