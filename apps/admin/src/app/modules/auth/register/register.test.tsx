import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "@onepunch/core/auth/api/auth.api";
import Register from "./register";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => (
    <a href={to}>{children}</a>
  ),
  useNavigate: () => vi.fn(),
}));
vi.mock("@react-oauth/google", () => ({ useGoogleLogin: () => vi.fn() }));
vi.mock("@onepunch/ui/legal/hooks/use-terms-queries", () => ({
  usePublishedTerms: () => ({ data: undefined }),
  useTermsLive: () => false,
}));

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retryDelay: 1 } } })
      }
    >
      <Register />
    </QueryClientProvider>,
  );

describe("Register", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // jsdom has none, and antd's grid asks for it.
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
  });

  it("shows how to get an account while sign-up is closed", async () => {
    vi.spyOn(authApi, "getSignUpPolicy").mockResolvedValue({ open: false });
    renderPage();
    expect(await screen.findByText("Accounts are by invitation")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Enter email")).toBeNull();
  });

  it("stays closed when the setting can't be read", async () => {
    vi.spyOn(authApi, "getSignUpPolicy").mockRejectedValue(new Error("down"));
    renderPage();
    expect(await screen.findByText("Accounts are by invitation")).toBeTruthy();
  });

  it("shows the form while sign-up is open", async () => {
    vi.spyOn(authApi, "getSignUpPolicy").mockResolvedValue({ open: true });
    renderPage();
    expect(await screen.findByPlaceholderText("Enter email")).toBeTruthy();
  });
});
