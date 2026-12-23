import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { medicationEpisode } from "../test/medicationFixtures";
import { episodeSummaryData } from "../presentation/episodeSummary";
import EpisodeSummaryContent from "./EpisodeSummaryContent";

it("muestra cada dosis sin repetirla como tarea general ni equiparar no administración con realizada", () => {
  const episode = medicationEpisode(); const order = episode.medication_orders!.orders[0];
  const first = order.doses[0];
  episode.tasks = [{ id: first.task_id, episode_id: 42, title: "Tarea técnica de medicamento", service: "NURSING", status: "PENDING", result: null, medication_order_id: 10 }];
  Object.assign(first, { state: "REVIEW_REQUIRED", note: "Motivo ficticio pendiente", actual_at: "2026-12-22T14:30:00Z", recorded_by: "enfermeria", recorded_at: "2026-12-22T14:31:00Z" });
  const data = episodeSummaryData(episode);
  expect(data.tasks).toHaveLength(0);
  render(<EpisodeSummaryContent data={data} consultedAt="2026-12-22T15:00:00Z" />);
  expect(screen.getByText(/Dosis 1: Pendiente de resolución médica/)).toBeVisible();
  expect(screen.getByText(/No administración:.*enfermeria/)).toBeVisible();
  expect(screen.queryByText(/Tarea técnica de medicamento/)).not.toBeInTheDocument();
});

it("incluye las notas y resoluciones en la comparación de datos previa a imprimir", () => {
  const episode = medicationEpisode(); const before = episodeSummaryData(episode);
  episode.medication_orders!.orders[0].doses[0].note = "Nota ficticia nueva";
  expect(episodeSummaryData(episode)).not.toEqual(before);
  const withNote = episodeSummaryData(episode);
  episode.medication_orders!.orders[0].doses[0].resolution = { actor: "medico", created_at: "2026-12-22T15:00:00Z", reason: "Cancelacion ficticia" };
  expect(episodeSummaryData(episode)).not.toEqual(withNote);
});
