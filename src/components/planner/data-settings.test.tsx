import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataSettings } from "./data-settings";

function uploadFile(name: string, contents: string) {
  const file = new File([contents], name, { type: "application/octet-stream" });
  Object.defineProperty(file, "text", { value: async () => contents });
  return file;
}

describe("planner backup settings", () => {
  it("rejects a malformed file without showing replacement controls", async () => {
    const user = userEvent.setup();
    render(<DataSettings onExport={vi.fn()} onImport={vi.fn()} />);

    await user.upload(screen.getByLabelText("Choose planner backup"), uploadFile("broken.weeklight", "not valid"));
    expect(screen.getByRole("status")).toHaveTextContent("isn’t a valid Weeklight backup");
    expect(screen.queryByRole("button", { name: "Replace Planner" })).not.toBeInTheDocument();
  });

  it("requires explicit confirmation before importing a valid backup", async () => {
    const user = userEvent.setup();
    const onImport = vi.fn().mockResolvedValue(undefined);
    render(<DataSettings onExport={vi.fn()} onImport={onImport} />);
    const backup = {
      kind: "weeklight-planner-backup",
      version: 1,
      exportedAt: "2026-08-08T12:00:00.000Z",
      tasks: [],
      courses: [],
      preferences: { showCompleted: true },
    };

    await user.upload(screen.getByLabelText("Choose planner backup"), uploadFile("planner.weeklight", JSON.stringify(backup)));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Replace your current planner?");
    expect(onImport).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Replace Planner" }));
    expect(onImport).toHaveBeenCalledWith(backup);
  });
});
