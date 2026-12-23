import { fireEvent, screen, waitFor, within } from "@testing-library/react";

/** Follow the same visible directory/back controls as a user. */
export function openEpisodeSection(title: string) {
  if (screen.queryByRole("region", { name: title })) return;
  if (!screen.queryByRole("region", { name: "Atención del episodio" })) {
    fireEvent.click(screen.getByRole("button", { name: "Volver al episodio" }));
  }
  const directory = screen.getByRole("region", { name: "Atención del episodio" });
  fireEvent.click(within(directory).getByRole("button", { name: name => name.startsWith(title) }));
}

export async function enterEpisodeSection(title: string) {
  await waitFor(() => {
    if (!screen.queryByRole("region", { name: title }) &&
        !screen.queryByRole("region", { name: "Atención del episodio" }) &&
        !screen.queryByRole("button", { name: "Volver al episodio" })) {
      throw new Error("El episodio todavía no está disponible");
    }
  });
  openEpisodeSection(title);
}
