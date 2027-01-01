import { useCallback } from "react";
import { message } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BILLING_LABEL } from "../constants/label.const";
import { authStorage } from "../../auth/auth-storage";
import { useAuthUser } from "../../auth/use-auth-user";
import { subscriptionApi } from "../services/subscription.api";
import type { PlanChangeRequest } from "../models/api/request/plan-change-request.model";
import type {
  AutoRenewPaymentMethod,
  CardDetails,
  StartAutoRenewRequest,
} from "../models/api/request/auto-renew-request.model";
import type {
  AutoRenewTarget,
  CheckoutStartedResponse,
} from "../models/api/response/subscription-response.model";
import { tokenizeCard } from "../services/paymongo-card.api";
import type {
  GroupRequest,
  ProductPlanRequest,
  ScheduleProductRequest,
} from "../models/api/request/product-request.model";
import type {
  StoragePurchaseRequest,
  StorageReductionRequest,
} from "../models/api/request/storage-request.model";

/** Every subscription query lives under this key -- SubscriptionChanged invalidates it whole. */
export const SUBSCRIPTION_QUERY_KEY = ["subscription"] as const;

/** While a new company is set up: how often to ask for its plan, and how many times before slowing down. */
const SETUP_POLL_MS = 5_000;
const SETUP_POLL_FAST_ATTEMPTS = 60;
const SETUP_POLL_SLOW_MS = 60_000;

/**
 * The current company's entitlements. Loaded once per company; SubscriptionChanged and
 * PlatformChanged pushes, a hub reconnect and the period-boundary timer refresh it. A company still
 * being set up is asked about again until its plan starts: the push saying so is easily missed,
 * because the page reloads into the new company at about that moment.
 */
export function useEntitlements() {
  useAuthUser(); // re-render (and re-key) when the session switches company
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "entitlements", tenantId],
    queryFn: () => subscriptionApi.getEntitlements(),
    enabled: !!tenantId && !!authStorage.getToken(),
    staleTime: Infinity,
    refetchInterval: ({ state }) => {
      if (state.data?.entitlements.status !== "Provisioning") return false;
      return state.dataUpdateCount < SETUP_POLL_FAST_ATTEMPTS
        ? SETUP_POLL_MS
        : SETUP_POLL_SLOW_MS;
    },
    retry: 1,
  });
}

/**
 * The support chat's verified identity for this person. Stable, so cached for the session -- and kept
 * out of the "subscription" key, so a SubscriptionChanged push doesn't ask for it again.
 */
export function useSupportIdentity(enabled: boolean) {
  const user = useAuthUser();
  return useQuery({
    queryKey: ["support-identity", user?.email],
    queryFn: () => subscriptionApi.getSupportIdentity(),
    enabled: enabled && !!authStorage.getToken(),
    staleTime: Infinity,
    retry: 1,
  });
}

/** The billing screen's data -- only for callers with Billing:View. */
export function useBilling(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "billing", tenantId],
    queryFn: () => subscriptionApi.getCurrent(),
    enabled: enabled && !!tenantId,
  });
}

/** Usage per company and the recommended plan -- slow, so it's its own query and the screen fills it in when it lands. */
export function useUsage(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "usage", tenantId],
    queryFn: () => subscriptionApi.getUsage(),
    enabled: enabled && !!tenantId,
  });
}

export function usePlans(enabled = true) {
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "plans"],
    queryFn: () => subscriptionApi.getPlans(),
    enabled,
    staleTime: 1000 * 60 * 30,
  });
}

function useSubscriptionMutation<TArgs, TResult>(
  mutationFn: (args: TArgs) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY }),
  });
}

export function useRequestPlanChange() {
  return useSubscriptionMutation((payload: PlanChangeRequest) =>
    subscriptionApi.requestChange(payload),
  );
}

export function useWithdrawPlanChange() {
  return useSubscriptionMutation(() => subscriptionApi.withdrawChange());
}

export function useCancelSubscription() {
  return useSubscriptionMutation(() => subscriptionApi.cancel());
}

export function useResumeSubscription() {
  return useSubscriptionMutation(() => subscriptionApi.resume());
}

/**
 * After starting a payment: off to the gateway's page -- or, when the account's credit already paid
 * it (no page to visit), the billing screen simply refreshes to show it paid.
 */
function usePaymentStarted() {
  const queryClient = useQueryClient();
  return ({ checkoutUrl }: CheckoutStartedResponse) => {
    if (checkoutUrl) {
      window.location.assign(checkoutUrl);
      return;
    }
    message.success(BILLING_LABEL.PAID_WITH_CREDIT);
    void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_QUERY_KEY });
  };
}

/** Pay online: opens the gateway's payment page -- the browser leaves the app for it. */
export function useStartCheckout() {
  const onStarted = usePaymentStarted();
  return useMutation({
    mutationFn: () => subscriptionApi.startCheckout(),
    onSuccess: onStarted,
  });
}

/** Renew early: pays for the next period now (it starts when the current one ends). */
export function useStartEarlyRenewal() {
  const onStarted = usePaymentStarted();
  return useMutation({
    mutationFn: () => subscriptionApi.startEarlyRenewal(),
    onSuccess: onStarted,
  });
}

/** This company's storage (plan capacity, blocks, usage, offerings) -- only for callers with Billing:View. */
export function useStorage(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "storage", tenantId],
    queryFn: () => subscriptionApi.getStorage(),
    enabled: enabled && !!tenantId,
  });
}

/**
 * How full storage is, for the warning banners. Loaded once; SubscriptionChanged refreshes it -- a
 * limit change, or the lifecycle job finding the account almost full -- never a timer.
 */
export function useStorageStatus(enabled = true) {
  useAuthUser(); // re-key when the session switches company
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "storage-status", tenantId],
    queryFn: () => subscriptionApi.getStorageStatus(),
    enabled: enabled && !!tenantId && !!authStorage.getToken(),
    staleTime: Infinity,
    retry: false,
  });
}

/** Prices more blocks (prorated). Nothing changes until it's paid, so it doesn't refresh anything. */
export function useQuoteStorage() {
  return useMutation({
    mutationFn: (payload: StoragePurchaseRequest) =>
      subscriptionApi.quoteStorage(payload),
  });
}

/** Pay online for storage blocks: opens the gateway's payment page -- the browser leaves the app for it. */
export function useStartStorageCheckout() {
  const onStarted = usePaymentStarted();
  return useMutation({
    mutationFn: (payload: StoragePurchaseRequest) =>
      subscriptionApi.startStorageCheckout(payload),
    onSuccess: onStarted,
  });
}

interface PayWithAutoRenewArgs {
  start: StartAutoRenewRequest;
  method: AutoRenewPaymentMethod;
  /** Card only: typed details, tokenized by PayMongo in the browser before anything is set up. */
  card?: CardDetails;
}

/**
 * Pay what's due and turn auto renew on: auto renew is set up (which returns PayMongo's publishable
 * key), the card is tokenized by PayMongo in the browser, and the first payment is confirmed with that
 * token. A retry after a card typo simply replaces the unpaid setup. The browser then leaves for the
 * authorization page (3-D Secure, the Maya app) -- or, when none is needed, goes straight to the
 * payment return screen.
 */
export function usePayWithAutoRenew() {
  return useMutation({
    mutationFn: async ({ start, method, card }: PayWithAutoRenewArgs) => {
      let paymentMethodId: string | undefined;
      const started = await subscriptionApi.startAutoRenew(start);
      if (method === "card") {
        if (!card || !started.publicKey)
          throw new Error("Card payment isn't available. Choose Maya.");
        paymentMethodId = await tokenizeCard(started.publicKey, card);
      }
      return subscriptionApi.confirmAutoRenew(started.checkoutId, {
        method,
        paymentMethodId,
      });
    },
    onSuccess: ({ checkoutId, redirectUrl }) =>
      window.location.assign(
        redirectUrl ?? `/billing/payment?checkout=${checkoutId}`,
      ),
  });
}

export function useTurnOffAutoRenew() {
  return useSubscriptionMutation((target: AutoRenewTarget) =>
    subscriptionApi.turnOffAutoRenew(target),
  );
}

/** A failed automatic charge, charged again on the saved method; billing refreshes either way. */
export function useRetryAutoRenew() {
  return useSubscriptionMutation((target: AutoRenewTarget) =>
    subscriptionApi.retryAutoRenew(target),
  );
}

interface ChangeAutoRenewMethodArgs {
  target: AutoRenewTarget;
  method: AutoRenewPaymentMethod;
  /** Card only: typed details, tokenized by PayMongo in the browser. */
  card?: CardDetails;
  /** PayMongo's publishable key (from the billing view), for tokenizing the card. */
  publicKey: string | null;
}

/**
 * Change the card or Maya account auto renew charges: a new card is tokenized by PayMongo in the
 * browser, then the server sets it up. The browser leaves to authorize it (3-D Secure, the Maya app) and
 * comes back to /billing/payment-method -- or goes straight there when none is needed.
 */
export function useChangeAutoRenewMethod() {
  return useMutation({
    mutationFn: async ({
      target,
      method,
      card,
      publicKey,
    }: ChangeAutoRenewMethodArgs) => {
      let paymentMethodId: string | undefined;
      if (method === "card") {
        if (!card || !publicKey)
          throw new Error("Card payment isn't available. Choose Maya.");
        paymentMethodId = await tokenizeCard(publicKey, card);
      }
      return subscriptionApi.changeAutoRenewMethod(target, {
        method,
        paymentMethodId,
      });
    },
    onSuccess: ({ redirectUrl }) =>
      window.location.assign(redirectUrl ?? "/billing/payment-method"),
  });
}

/** Where a payment method change stands, asked once on the return screen. */
export function useAutoRenewMethodState(target: AutoRenewTarget) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [
      ...SUBSCRIPTION_QUERY_KEY,
      "auto-renew-method",
      target,
      tenantId,
    ],
    queryFn: () => subscriptionApi.refreshAutoRenewMethod(target),
    enabled: !!tenantId,
    staleTime: 0,
    retry: 1,
  });
}

export function useRequestStorageReduction() {
  return useSubscriptionMutation((payload: StorageReductionRequest) =>
    subscriptionApi.requestStorageReduction(payload),
  );
}

export function useWithdrawStorageReduction() {
  return useSubscriptionMutation((addOnId: string) =>
    subscriptionApi.withdrawStorageReduction(addOnId),
  );
}

/** The add-ons the account holds and may buy -- only for callers with Billing:View. */
export function useAddOns(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "addons", tenantId],
    queryFn: () => subscriptionApi.getAddOns(),
    enabled: enabled && !!tenantId,
  });
}

/** Prices an add-on (the days left). Nothing changes until it's paid. */
export function useQuoteAddOn() {
  return useMutation({
    mutationFn: ({ code, quantity }: { code: string; quantity?: number }) =>
      subscriptionApi.quoteAddOn(code, quantity),
  });
}

/** Pay online for an add-on: opens the gateway's page -- the browser leaves the app for it. */
export function useStartAddOnCheckout() {
  const onStarted = usePaymentStarted();
  return useMutation({
    mutationFn: ({ code, quantity }: { code: string; quantity?: number }) =>
      subscriptionApi.startAddOnCheckout(code, quantity),
    onSuccess: onStarted,
  });
}

export function useRemoveAddOn() {
  return useSubscriptionMutation((code: string) =>
    subscriptionApi.removeAddOn(code),
  );
}

/** Hold fewer units of an add-on paid on every renewal, from the end of the paid period. */
export function useScheduleAddOnQuantity() {
  return useSubscriptionMutation(
    ({ code, quantity }: { code: string; quantity: number }) =>
      subscriptionApi.scheduleAddOnQuantity(code, quantity),
  );
}

export function useKeepAddOnQuantity() {
  return useSubscriptionMutation((code: string) =>
    subscriptionApi.keepAddOnQuantity(code),
  );
}

export function useKeepAddOn() {
  return useSubscriptionMutation((code: string) =>
    subscriptionApi.keepAddOn(code),
  );
}

export function useAcceptAddOnListPrice() {
  return useSubscriptionMutation((code: string) =>
    subscriptionApi.acceptAddOnListPrice(code),
  );
}

/** The products the account holds and the plans it may add -- only for callers with Billing:View. */
export function useProducts(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "products", tenantId],
    queryFn: () => subscriptionApi.getProducts(),
    enabled: enabled && !!tenantId,
  });
}

/** Prices adding a product or a higher plan (the days left). Nothing changes until it's paid. */
export function useQuoteProduct() {
  return useMutation({
    mutationFn: (payload: ProductPlanRequest) =>
      subscriptionApi.quoteProduct(payload),
  });
}

/** Pay online for a product: opens the gateway's page -- the browser leaves the app for it. */
export function useStartProductCheckout() {
  const onStarted = usePaymentStarted();
  return useMutation({
    mutationFn: (payload: ProductPlanRequest) =>
      subscriptionApi.startProductCheckout(payload),
    onSuccess: onStarted,
  });
}

export function useScheduleProductChange() {
  return useSubscriptionMutation((payload: ScheduleProductRequest) =>
    subscriptionApi.scheduleProductChange(payload),
  );
}

/** The bundles the account may buy or holds -- only for callers with Billing:View. */
export function useGroups(enabled = true) {
  const tenantId = authStorage.getTenantId();
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "groups", tenantId],
    queryFn: () => subscriptionApi.getGroups(),
    enabled: enabled && !!tenantId,
  });
}

/** Prices a bundle (the days left on what it adds to the bill). Nothing changes until it's paid. */
export function useQuoteGroup() {
  return useMutation({
    mutationFn: (payload: GroupRequest) => subscriptionApi.quoteGroup(payload),
  });
}

/** Pay online for a bundle: opens the gateway's page -- the browser leaves the app for it. */
export function useStartGroupCheckout() {
  const onStarted = usePaymentStarted();
  return useMutation({
    mutationFn: (payload: GroupRequest) =>
      subscriptionApi.startGroupCheckout(payload),
    onSuccess: onStarted,
  });
}

/** Takes a product on trial: nothing is charged, and a paid-up account's trial runs on its own days. */
export function useStartProductTrial() {
  return useSubscriptionMutation((product: string) =>
    subscriptionApi.startProductTrial(product),
  );
}

export function useWithdrawProductChange() {
  return useSubscriptionMutation((product: string) =>
    subscriptionApi.withdrawProductChange(product),
  );
}

const CHECKOUT_POLL_MS = 3000;

/**
 * An online payment, refetched every few seconds while `poll` is on and it's still unpaid --
 * the server checks with the gateway each time, so this confirms it even if the webhook is late.
 */
export function useCheckout(checkoutId: string | undefined, poll: boolean) {
  return useQuery({
    queryKey: [...SUBSCRIPTION_QUERY_KEY, "checkout", checkoutId],
    queryFn: () => subscriptionApi.getCheckout(checkoutId ?? ""),
    enabled: !!checkoutId,
    staleTime: 0,
    retry: 1,
    refetchInterval: (query) =>
      poll && query.state.data?.status === "Open" ? CHECKOUT_POLL_MS : false,
  });
}

/** Refetches the plan and entitlements -- after a payment changed them. */
export function useRefreshSubscription() {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...SUBSCRIPTION_QUERY_KEY, "billing"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...SUBSCRIPTION_QUERY_KEY, "entitlements"],
        }),
      ]),
    [queryClient],
  );
}
