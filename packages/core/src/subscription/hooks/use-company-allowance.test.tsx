import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { usePlanRestrictionStore } from "../../stores/plan-restriction.store";
import { subscriptionApi } from "../services/subscription.api";
import { useNewCompanyCheck } from "./use-company-allowance";

const allowance = {
  included: 0,
  max: 0,
  used: 0,
  canCreate: false,
  refusal: "Your account can't create a company. Contact us to add one.",
  canBuyExtra: false,
};

const renderCheck = () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useNewCompanyCheck(), { wrapper }).result.current;
};

describe("useNewCompanyCheck", () => {
  const show = vi.fn();

  beforeEach(() => {
    vi.restoreAllMocks();
    show.mockReset();
    usePlanRestrictionStore.setState({ show });
  });

  it("lets someone with room create a company", async () => {
    vi.spyOn(subscriptionApi, "getCompanyAllowance").mockResolvedValue({
      ...allowance,
      included: 1,
      max: 1,
      canCreate: true,
      refusal: null,
    });

    await expect(renderCheck()()).resolves.toBe(true);
    expect(show).not.toHaveBeenCalled();
  });

  it("stops someone without room and shows the server's reason", async () => {
    vi.spyOn(subscriptionApi, "getCompanyAllowance").mockResolvedValue(
      allowance,
    );

    await expect(renderCheck()()).resolves.toBe(false);
    expect(show).toHaveBeenCalledWith(
      expect.objectContaining({ detail: allowance.refusal, max: 0, used: 0 }),
    );
  });

  it("asks again each time, so a number raised in the console counts at once", async () => {
    vi.spyOn(subscriptionApi, "getCompanyAllowance")
      .mockResolvedValueOnce(allowance)
      .mockResolvedValueOnce({ ...allowance, canCreate: true, refusal: null });
    const check = renderCheck();

    await expect(check()).resolves.toBe(false);
    await expect(check()).resolves.toBe(true);
  });
});
