import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlannerAccess } from "./planner-access";

describe("planner access", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("opens the planner after a correct code", async () => {
    const user = userEvent.setup();
    const onOpened = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 })));
    render(<PlannerAccess onOpened={onOpened} />);

    await user.type(screen.getByLabelText("Planner code"), "library-sunrise");
    await user.click(screen.getByRole("button", { name: "Open Planner" }));

    expect(onOpened).toHaveBeenCalledOnce();
  });

  it("keeps the screen open with a friendly invalid-code message", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "That planner code doesn’t match." }), { status: 401 }),
      ),
    );
    render(<PlannerAccess onOpened={vi.fn()} />);

    await user.type(screen.getByLabelText("Planner code"), "wrong-code");
    await user.click(screen.getByRole("button", { name: "Open Planner" }));

    expect(screen.getByRole("alert")).toHaveTextContent("That planner code doesn’t match.");
    expect(screen.getByLabelText("Planner code")).toHaveFocus();
  });

  it("does not send the form twice while it is opening", async () => {
    const user = userEvent.setup();
    let resolveRequest!: (response: Response) => void;
    const request = new Promise<Response>((resolve) => {
      resolveRequest = resolve;
    });
    const fetchSpy = vi.fn().mockReturnValue(request);
    vi.stubGlobal("fetch", fetchSpy);
    render(<PlannerAccess onOpened={vi.fn()} />);

    await user.type(screen.getByLabelText("Planner code"), "library-sunrise");
    const button = screen.getByRole("button", { name: "Open Planner" });
    await user.click(button);

    expect(button).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledOnce();
    resolveRequest(new Response(JSON.stringify({ ok: true }), { status: 200 }));
  });
});
