import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signatureApi } from "../../services/signature.api";
import { SignatureModal } from "./signature-modal";

vi.mock("../../services/signature.api", () => ({
  signatureApi: { get: vi.fn(), save: vi.fn(), remove: vi.fn() },
}));
vi.mock("./signature-pad", () => ({
  SignaturePad: ({ onChange }: { onChange: (image: string) => void }) => (
    <button onClick={() => onChange("NEW")}>draw</button>
  ),
}));

const calls: string[] = [];
const sign = vi.fn(async () => void calls.push("sign"));
const close = vi.fn();

function show(withoutText?: string) {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <SignatureModal
        title="Sign"
        okText="Approve"
        intro=""
        onConfirm={sign}
        onClose={close}
        withoutText={withoutText}
      />
    </QueryClientProvider>,
  );
}

// The icon is part of a button's name ("check-circle Approve").
const button = (name: string) =>
  screen.findByRole("button", { name: new RegExp(`${name}$`) });

describe("SignatureModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    calls.length = 0;
    vi.mocked(signatureApi.save).mockImplementation(async (image) => {
      calls.push("save");
      return { image };
    });
  });

  it("signs with the saved signature without drawing it again", async () => {
    vi.mocked(signatureApi.get).mockResolvedValue({ image: "OLD" });
    show();
    await screen.findByAltText("Signature of you");
    await userEvent.click(await button("Approve"));
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(calls).toEqual(["sign"]);
  });

  it("needs one when none is saved, and saves it before signing", async () => {
    vi.mocked(signatureApi.get).mockResolvedValue({ image: null });
    show();
    const draw = await button("draw");
    expect(await button("Approve")).toBeDisabled();
    await userEvent.click(draw);
    await userEvent.click(await button("Approve"));
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(calls).toEqual(["save", "sign"]);
  });

  it("goes on without one only where that is offered", async () => {
    vi.mocked(signatureApi.get).mockResolvedValue({ image: null });
    show("Approve without a signature");
    await userEvent.click(await button("Approve without a signature"));
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(calls).toEqual(["sign"]);
  });

  it("does not ask for a new one when the saved one failed to load", async () => {
    vi.mocked(signatureApi.get).mockRejectedValue(new Error("down"));
    show("Approve without a signature");
    await button("Try again");
    expect(await button("Approve")).toBeDisabled();
    expect(screen.queryByText("draw")).toBeNull();
    expect(screen.queryByText("Approve without a signature")).toBeNull();
  });
});
