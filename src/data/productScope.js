// Product types only. Do not reject e.g. vinegar in the ingredient list.
export function inScope({name,category}) {
  const type=(name+' '+category).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
  const excluded=/\b(alkol|alkollu|tutun|tutunu|sigara|sigarasi|puro|nikotin|nargile|bira|sarap|viski|votka|vodka|raki|likor|tekila|whisky|whiskey|beer|wine|tobacco|cigarette|champagne|sampanya|konyak|vermut)\b/;
  return !excluded.test(type.replace(/\b(sarap|bira) sirkesi\b|\balkolsuz (bira|sarap)\b/g,''));
}
