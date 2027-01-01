import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authStorage } from "../auth/auth-storage";
import { FEATURE_KEYS } from "../constants/entitlement-keys.const";
import type { EntitlementsResponse } from "../subscription/models/api/response/subscription-response.model";
import { subscriptionApi } from "../subscription/services/subscription.api";
import { useMyProducts } from "./use-my-products";

// The product addresses are read when the module loads, so they are set before the imports run.
vi.hoisted(() => {
  for (const app of ["ADMIN", "HRIS", "ACCOUNTING", "WATERWORKS"]) {
    vi.stubEnv(`VITE_PRODUCT_URL_${app}`, `https://${app}.test`);
  }
});

const view = (status: string, features: string[]) =>
  ({
    entitlements: {
      status,
      features: Object.fromEntries(features.map((key) => [key, true])),
      sources: {},
    },
    featureAvailableOn: {},
  }) as unknown as EntitlementsResponse;

// What the server answers while a new company is set up: everything allowed, no plan yet.
const settingUp = view("Provisioning", Object.values(FEATURE_KEYS));
const onTrial = view("Trialing", [FEATURE_KEYS.WATERWORKS_CORE]);

function renderProducts() {
  authStorage.save("token", {
    email: "owner@example.com",
    name: "Owner",
    roles: ["Owner"],
    permissions: [],
    tenantId: "new-company",
  });
  const ask = vi
    .spyOn(subscriptionApi, "getEntitlements")
    .mockResolvedValueOnce(settingUp)
    .mockResolvedValue(onTrial);
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useMyProducts(), { wrapper });
  return { keys: () => result.current.map((product) => product.key), ask };
}

describe("useMyProducts for a company just created", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("offers only Admin during setup, then the plan's apps without a reload", async () => {
    const { keys, ask } = renderProducts();

    await act(() => vi.advanceTimersByTimeAsync(100));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(keys()).toEqual(["admin"]);

    await act(() => vi.advanceTimersByTimeAsync(6_000));
    expect(keys()).toEqual(["admin", "waterworks"]);

    // The plan is known: no more asking.
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(ask).toHaveBeenCalledTimes(2);
  });
});
