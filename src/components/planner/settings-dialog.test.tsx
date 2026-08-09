import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SettingsDialog } from "./settings-dialog";

describe("settings dialog keyboard access", () => {
  it("focuses its close control and closes with Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <SettingsDialog
        open
        courses={[]}
        showCompleted
        onClose={onClose}
        onCourseUpdate={vi.fn()}
        onShowCompleted={vi.fn()}
        onExport={vi.fn()}
        onImport={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getByRole("button", { name: "Close settings" })).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
