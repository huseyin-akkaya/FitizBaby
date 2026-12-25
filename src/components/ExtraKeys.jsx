import { useState } from "react";

export default function ExtraKeys({ id, value, update, email = false }) {
  const [upper, setUpper] = useState(false);
  const insert = letter => {
    const field = document.getElementById(id);
    const start = field.selectionStart ?? value.length;
    const next = value.slice(0, start) + letter + value.slice(field.selectionEnd ?? start);
    if ((field.maxLength >= 0 && next.length > field.maxLength) || (email && next.indexOf('@') !== next.lastIndexOf('@'))) return;
    update(next);
    field.focus();
    requestAnimationFrame(() => field.setSelectionRange(start + 1, start + 1));
  };
  const style = "min-h-10 min-w-8 flex-1 rounded-lg bg-green-50 text-sm font-semibold text-green-900 hover:bg-green-100";
  return <div className="mt-1 flex flex-wrap gap-1" onMouseDown={e => e.preventDefault()}>
    {!email && <button type="button" className={style} aria-label="Büyük harf" aria-pressed={upper} onClick={() => setUpper(!upper)}>⇧</button>}
    {[...(email ? "@" : upper ? "ÇĞİIÖŞÜ" : "çğıiöşü")].map(letter =>
      <button key={letter} type="button" className={style} onClick={() => insert(letter)}>{letter}</button>)}
  </div>;
}
