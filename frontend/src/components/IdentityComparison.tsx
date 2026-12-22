import { useEffect, useRef, useState } from "react";
import type { IdentityReview } from "../types/clinical";

export default function IdentityComparison({ review, inline = false }: { review: IdentityReview; inline?: boolean }) {
  const node = useRef<HTMLDivElement>(null);
  const [stale, setStale] = useState(false);
  useEffect(() => {
    const form = node.current?.closest("form");
    if (!inline || !form) return;
    const check = () => {
      const data = new FormData(form);
      setStale(["name", "birth_date", "document"].some(key => data.get(key) !== review.proposed[key as keyof typeof review.proposed]));
    };
    form.addEventListener("input", check);
    return () => form.removeEventListener("input", check);
  }, [review, inline]);
  const pending = review.candidates.filter(item => !item.resolved);
  return <div ref={node} className="identity-comparison">
    <h3>Cotejar fichas de pacientes</h3>
    <p>Ficha revisada: {review.proposed.name} · {review.proposed.document ?? "Sin documento"} · Nacimiento: {review.proposed.birth_date ?? "Sin registrar"}.</p>
    {stale ? <p role="alert">Cambiaste los datos cotejados. Guarda de nuevo para consultar las coincidencias actuales antes de confirmarlas.</p> : <>
      {!!pending.length && <input type="hidden" name="_review_version" value={review.review_version} />}
      {pending.map(person => <article key={person.id}>
        <p><strong>Otra ficha: {person.name}</strong></p>
        <p>Documento: {person.document ?? "Sin registrar"} · Nacimiento: {person.birth_date ?? "Sin registrar"}.</p>
        {person.can_confirm_distinct ? <label className="checkbox-field"><input type="checkbox" name={`_review_patient_${person.id}`} value="true" required />
          Cotejé ambas identidades: son personas distintas</label> : <p role="alert">Documento coincidente o ausente. No se puede confirmar que sean personas distintas desde este formulario; requiere revisión de los datos.</p>}
      </article>)}
      {inline && pending.some(item => item.can_confirm_distinct) && <>
        <label>Motivo para distinguir las fichas<textarea name="_review_reason" required minLength={3} maxLength={2000} /></label>
        <label>Fuente del cotejo de ambas identidades<textarea name="_review_source" required minLength={3} maxLength={2000} /></label>
      </>}
    </>}
    {review.candidates.some(item => item.resolved) && <p>Las demás coincidencias ya fueron cotejadas como personas distintas con sus datos actuales.</p>}
  </div>;
}
