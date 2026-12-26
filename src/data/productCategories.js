export const categoryDefinitions = [
  { name: "Ekmek ve Lavaş", icon: "🫓" },
  { name: "Kahvaltılık", icon: "🥣" },
  { name: "Süt Ürünleri", icon: "🥛" },
  { name: "Et & Tavuk", icon: "🍗" },
  { name: "Atıştırmalık", icon: "🍫" },
  { name: "İçecekler", icon: "🥤" },
  { name: "Protein Kaynakları", icon: "💪" },
  {"name":"Soslar ve Salça","icon":"🍅"},
  {"name":"Konserve ve Turşu","icon":"🥫"},
  {"name":"Dondurulmuş Gıdalar","icon":"🧊"},
  {"name":"Bakliyat ve Makarna","icon":"🍝"},
  {"name":"Hazır Yemekler","icon":"🍲"},
  {"name":"Tatlı ve Dondurma","icon":"🍨"},
  {"name":"Şarküteri","icon":"🥓"},
  {"name":"Kuruyemiş ve Kuru Meyve","icon":"🥜"},
  {"name":"Zeytin ve Yağ","icon":"🫒"},
  {"name":"Meyve","icon":"🍓"},
  {"name":"Kakao ve Kahve","icon":"☕"},
];

export const homeCategoryShortcuts = categoryDefinitions.slice(0, 6);

const categoryAliases = {
  "Et & Tavuk": ["Protein Kaynakları"],
};

export const getCategoryIcon = (name) => categoryDefinitions.find((category) => category.name === name)?.icon ?? "🥗";

export const getProductCategoryNames = (product) => [
  ...new Set([product.category, ...(categoryAliases[product.category] ?? [])].filter(Boolean)),
];

export const productBelongsToCategory = (product, category) =>
  category === "Tümü" || getProductCategoryNames(product).includes(category);

export const getProductCategories = (products = []) => {
  const knownNames = categoryDefinitions.map(({ name }) => name);
  const additionalNames = [...new Set(products.map((product) => product.category).filter(Boolean))]
    .filter((name) => !knownNames.includes(name));

  return [...knownNames, ...additionalNames];
};
