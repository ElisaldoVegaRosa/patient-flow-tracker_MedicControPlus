import type { Episode } from "../types/clinical";

/** Only displayed data participates in the review-before-print comparison. */
export function episodeSummaryData(episode: Episode) {
  return {
    id: episode.id, name: episode.name, document: episode.document, birth: episode.birth_date,
    identity: episode.identity_status, status: episode.status, priority: episode.priority,
    location: episode.location, started: episode.started_at, closed: episode.closed_at,
    reason: episode.consultation_reason, area: episode.care?.area_name,
    owners: episode.care?.slots.map(slot => ({ discipline: slot.discipline,
      name: slot.owner?.display_name || slot.owner?.username, coverage: slot.needs_coverage,
      proposed: slot.proposed?.display_name || slot.proposed?.username })) ?? [],
    notes: episode.events.filter(event => ["MEDICAL_EVALUATION", "DISCHARGE", "EPISODE_REOPENED"].includes(event.type))
      .map(event => ({ id: event.id, type: event.type, annulled: !!event.annulled,
        note: event.annulled ? null : event.current_note ?? event.note,
        corrected: !event.annulled && event.current_note != null && event.current_note !== event.note,
        author: event.username, at: event.created_at })),
    vitals: episode.vitals.map(v => ({ id: v.id, at: v.created_at ?? v.at, temperature: v.temperature,
      pulse: v.heart_rate, systolic: v.systolic, diastolic: v.diastolic, spo2: v.spo2, respiratory: v.respiratory_rate })),
    tasks: episode.tasks.filter(task => !task.medication_order_id && (task.service !== "LAB" || !episode.laboratory?.orders.some(order => order.task_id === task.id)))
      .map(task => ({ id: task.id, title: task.title, service: task.service, status: task.status,
        reevaluation: !!task.reevaluation_group_id,
        result: task.status === "COMPLETED" ? task.result : null, due: task.due_at,
        author: task.completion?.completed_by ?? episode.reevaluation_changes?.find(change => change.task_id === task.id && change.action === "COMPLETE")?.actor,
        at: task.completion?.completed_at ?? episode.reevaluation_changes?.find(change => change.task_id === task.id && change.action === "COMPLETE")?.created_at,
        cancellation: episode.record_changes?.find(change => change.target_type === "TASK" && change.target_id === task.id && change.action === "CANCEL_GENERAL_TASK")?.reason ??
          episode.reevaluation_changes?.find(change => change.task_id === task.id && change.action === "CANCEL")?.reason,
        corrected: task.management?.original_result != null && task.management.original_result !== task.result })),
    medications: episode.medication_orders?.orders.map(order => ({ id: order.id, medication: order.medication, dose: order.dose, route: order.route, instructions: order.instructions,
      created_by: order.created_by, created_at: order.created_at, stopped_by: order.stopped_by, stopped_at: order.stopped_at, stop_reason: order.stop_reason,
      doses: order.doses.map(dose => ({ position: dose.position, state: dose.state, due_at: dose.due_at, actual_at: dose.actual_at,
        recorded_by: dose.recorded_by, recorded_at: dose.recorded_at, note: dose.note, resolution: dose.resolution })) })) ?? [],
    labs: episode.laboratory?.orders.map(order => ({ id: order.task_id, status: order.task_status,
      title: episode.tasks.find(task => task.id === order.task_id)?.title,
      results: order.results?.map(analysis => {
        const current = analysis.current_version;
        const valid = !analysis.cancelled_at && analysis.has_published_result && analysis.satisfies_current_samples && current?.action !== "ANNUL";
        return { id: analysis.id, title: analysis.title, cancelled: !!analysis.cancelled_at,
          reason: analysis.cancellation_reason, result: valid ? current?.result : null,
          at: valid ? current?.published_at : null, reviewed: valid ? current?.review?.reviewed_at : null,
          pendingReview: valid && analysis.needs_medical_review,
          previous: !valid && analysis.has_published_result, annulled: current?.action === "ANNUL" };
      }) ?? [] })) ?? [],
    alerts: episode.alerts.map(alert => ({ id: alert.id, reason: alert.reason, status: alert.status, severity: alert.severity })),
    followups: episode.lab_followups?.filter(f => f.current_cycle).map(f => ({ id: f.id,
      owner: f.owner?.display_name || f.owner?.username, due: f.review_due_at, plan: f.communication_plan,
      results: f.pending_results, reviews: f.pending_reviews, coverage: f.coverage_pending })) ?? [],
  };
}

