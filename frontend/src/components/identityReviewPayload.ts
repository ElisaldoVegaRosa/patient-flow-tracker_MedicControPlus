export function reviewPayload(fields: FormData) {
  return {
    review_version: String(fields.get("_review_version") ?? ""),
    patient_ids: [...fields.keys()].filter(name => name.startsWith("_review_patient_")).map(name => Number(name.slice(16))),
    reason: String(fields.get("_review_reason") ?? fields.get("reason") ?? ""),
    verification_source: String(fields.get("_review_source") ?? fields.get("verification_source") ?? ""),
  };
}
export function identityPayload(fields: FormData): Record<string, unknown> {
  const data: Record<string, unknown> = Object.fromEntries([...fields].filter(([name]) => !name.startsWith("_review_")));
  if (fields.has("_review_version")) data.distinct_review = reviewPayload(fields);
  return data;
}

export function matchesIdentitySubmission(fields: FormData, payload: Record<string, unknown>) {
  const current = identityPayload(fields);
  return Object.entries(payload).every(([name, value]) => JSON.stringify(current[name]) === JSON.stringify(value));
}
