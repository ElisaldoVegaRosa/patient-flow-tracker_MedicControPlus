import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { acknowledgeInterruptedWrites, invalidateSession } from "../api/client";

// jsdom has no layout viewport; navigation tests assert the requested scroll position.
beforeEach(() => { vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });

afterEach(() => {
  cleanup();
  invalidateSession();
  acknowledgeInterruptedWrites();
  localStorage.clear();
  sessionStorage.clear();
});
