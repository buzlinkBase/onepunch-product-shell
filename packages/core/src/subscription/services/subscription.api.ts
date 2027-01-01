import httpClient from "../../http/http-client";
import { PLATFORM_API_PREFIX, buildApiUrl } from "../../http/api-url.util";
import type { PlanChangeRequest } from "../models/api/request/plan-change-request.model";
import type { CompanyAllowanceResponse } from "../models/api/response/company-allowance-response.model";
import type {
  GroupRequest,
  ProductPlanRequest,
  ScheduleProductRequest,
} from "../models/api/request/product-request.model";
import type {
  AccountGroupResponse,
  PlanGroupQuoteResponse,
} from "../models/api/response/group-response.model";
import type {
  AddOnQuoteResponse,
  AddOnsResponse,
} from "../models/api/response/addon-response.model";
import type {
  ProductChangeQuoteResponse,
  ProductsResponse,
  ProductTrialStartedResponse,
  ScheduledProductChangeResponse,
} from "../models/api/response/product-response.model";
import type {
  ConfirmAutoRenewRequest,
  StartAutoRenewRequest,
} from "../models/api/request/auto-renew-request.model";
import type {
  StoragePurchaseRequest,
  StorageReductionRequest,
} from "../models/api/request/storage-request.model";
import type {
  StorageQuoteResponse,
  StorageStatusResponse,
  StorageSummaryResponse,
} from "../models/api/response/storage-response.model";
import type {
  AutoRenewConfirmedResponse,
  AutoRenewMethodChangeResponse,
  AutoRenewMethodStateResponse,
  AutoRenewRetriedResponse,
  AutoRenewStartedResponse,
  AutoRenewTarget,
  BillingResponse,
  CheckoutResponse,
  CheckoutStartedResponse,
  EntitlementsResponse,
  PlanChangeQuoteResponse,
  PlanResponse,
  SupportIdentityResponse,
  UsageResponse,
} from "../models/api/response/subscription-response.model";

const ENDPOINT = buildApiUrl(PLATFORM_API_PREFIX.tenants, "subscriptions");

export const subscriptionApi = {
  /** How many companies the signed-in person may own -- works before they have any. */
  getCompanyAllowance(): Promise<CompanyAllowanceResponse> {
    return httpClient.getUnwrapped<CompanyAllowanceResponse>(
      `${ENDPOINT}/company-allowance`,
      { _skipErrorNotification: true },
    );
  },
  /** What the current company may use -- every member can read this. */
  getEntitlements(): Promise<EntitlementsResponse> {
    return httpClient.getUnwrapped<EntitlementsResponse>(
      `${ENDPOINT}/entitlements`,
      { _skipErrorNotification: true },
    );
  },

  /** The signed-in person's verified identity for the support chat. */
  getSupportIdentity(): Promise<SupportIdentityResponse> {
    return httpClient.getUnwrapped<SupportIdentityResponse>(
      `${ENDPOINT}/support-identity`,
      { _skipErrorNotification: true },
    );
  },

  /** Plan, status, usage and payments -- needs Billing:View. */
  getCurrent(): Promise<BillingResponse> {
    return httpClient.getUnwrapped<BillingResponse>(`${ENDPOINT}/current`);
  },

  /** Usage per company and the recommended plan -- slow (counts in other services), so loaded apart. */
  getUsage(): Promise<UsageResponse> {
    return httpClient.getUnwrapped<UsageResponse>(`${ENDPOINT}/usage`);
  },

  getPlans(): Promise<PlanResponse[]> {
    return httpClient.getUnwrapped<PlanResponse[]>(`${ENDPOINT}/plans`);
  },

  /** Plan-limit refusals are shown by the caller (with the violations), not as a toast. */
  requestChange(payload: PlanChangeRequest): Promise<PlanChangeQuoteResponse> {
    return httpClient.postUnwrapped<PlanChangeQuoteResponse>(
      `${ENDPOINT}/change`,
      payload,
      { _skipErrorNotification: true },
    );
  },

  withdrawChange(): Promise<void> {
    return httpClient.delete<void>(`${ENDPOINT}/change`);
  },

  cancel(): Promise<void> {
    return httpClient.post<void>(`${ENDPOINT}/cancel`);
  },

  resume(): Promise<void> {
    return httpClient.post<void>(`${ENDPOINT}/resume`);
  },

  /** Opens the payment gateway's page for what's due now -- needs Billing:Manage. */
  startCheckout(): Promise<CheckoutStartedResponse> {
    return httpClient.postUnwrapped<CheckoutStartedResponse>(
      `${ENDPOINT}/checkout`,
    );
  },

  /** Renew early: opens the payment page for the next period, which starts when this one ends -- needs Billing:Manage. */
  startEarlyRenewal(): Promise<CheckoutStartedResponse> {
    return httpClient.postUnwrapped<CheckoutStartedResponse>(
      `${ENDPOINT}/renew-early`,
    );
  },

  /** This company's storage: plan capacity, blocks held, usage, offerings -- needs Billing:View. */
  getStorage(): Promise<StorageSummaryResponse> {
    return httpClient.getUnwrapped<StorageSummaryResponse>(
      `${ENDPOINT}/storage`,
    );
  },

  /** Capacity and usage only, for the warning banners -- also open to the company's Admins. */
  getStorageStatus(): Promise<StorageStatusResponse> {
    return httpClient.getUnwrapped<StorageStatusResponse>(
      `${ENDPOINT}/storage/status`,
      { _skipErrorNotification: true },
    );
  },

  /** The prorated price of more blocks -- needs Billing:Manage. */
  quoteStorage(payload: StoragePurchaseRequest): Promise<StorageQuoteResponse> {
    return httpClient.postUnwrapped<StorageQuoteResponse>(
      `${ENDPOINT}/storage/quote`,
      payload,
    );
  },

  /** Opens the payment gateway's page for the blocks -- needs Billing:Manage. */
  startStorageCheckout(
    payload: StoragePurchaseRequest,
  ): Promise<CheckoutStartedResponse> {
    return httpClient.postUnwrapped<CheckoutStartedResponse>(
      `${ENDPOINT}/storage/checkout`,
      payload,
    );
  },

  /** Turns auto renew on by paying what's due now; returns the payment to complete -- needs Billing:Manage. */
  startAutoRenew(
    payload: StartAutoRenewRequest,
  ): Promise<AutoRenewStartedResponse> {
    return httpClient.postUnwrapped<AutoRenewStartedResponse>(
      `${ENDPOINT}/auto-renew`,
      payload,
    );
  },

  /** Pays auto renew's first invoice with a PayMongo card token or Maya. */
  confirmAutoRenew(
    checkoutId: string,
    payload: ConfirmAutoRenewRequest,
  ): Promise<AutoRenewConfirmedResponse> {
    return httpClient.postUnwrapped<AutoRenewConfirmedResponse>(
      `${ENDPOINT}/auto-renew/${checkoutId}/confirm`,
      payload,
    );
  },

  turnOffAutoRenew(target: AutoRenewTarget): Promise<void> {
    return httpClient.delete<void>(`${ENDPOINT}/auto-renew/${target}`);
  },

  /** A failed automatic charge: charge the open invoice again on the saved card or Maya account. */
  retryAutoRenew(target: AutoRenewTarget): Promise<AutoRenewRetriedResponse> {
    return httpClient.postUnwrapped<AutoRenewRetriedResponse>(
      `${ENDPOINT}/auto-renew/${target}/retry`,
    );
  },

  /** Change the card (a PayMongo token, never card details) or Maya account auto renew charges. */
  changeAutoRenewMethod(
    target: AutoRenewTarget,
    payload: ConfirmAutoRenewRequest,
  ): Promise<AutoRenewMethodChangeResponse> {
    return httpClient.putUnwrapped<AutoRenewMethodChangeResponse>(
      `${ENDPOINT}/auto-renew/${target}/payment-method`,
      payload,
    );
  },

  /** After authorizing a new payment method: where the change stands. */
  refreshAutoRenewMethod(
    target: AutoRenewTarget,
  ): Promise<AutoRenewMethodStateResponse> {
    return httpClient.postUnwrapped<AutoRenewMethodStateResponse>(
      `${ENDPOINT}/auto-renew/${target}/payment-method/refresh`,
      undefined,
      { _skipErrorNotification: true },
    );
  },

  requestStorageReduction(payload: StorageReductionRequest): Promise<void> {
    return httpClient.post<void>(`${ENDPOINT}/storage/reduction`, payload);
  },

  withdrawStorageReduction(addOnId: string): Promise<void> {
    return httpClient.delete<void>(`${ENDPOINT}/storage/reduction/${addOnId}`);
  },

  /** The products the account holds and the plans of other products it may add -- needs Billing:View. */
  getProducts(): Promise<ProductsResponse> {
    return httpClient.getUnwrapped<ProductsResponse>(`${ENDPOINT}/products`);
  },

  /** What adding a product, or moving one to a higher plan, costs today. Changes nothing -- needs Billing:Manage. */
  quoteProduct(
    payload: ProductPlanRequest,
  ): Promise<ProductChangeQuoteResponse> {
    return httpClient.postUnwrapped<ProductChangeQuoteResponse>(
      `${ENDPOINT}/products/quote`,
      payload,
      { _skipErrorNotification: true },
    );
  },

  /** Opens the payment gateway's page for the days left; with no page the product is already in effect -- needs Billing:Manage. */
  startProductCheckout(
    payload: ProductPlanRequest,
  ): Promise<CheckoutStartedResponse> {
    return httpClient.postUnwrapped<CheckoutStartedResponse>(
      `${ENDPOINT}/products/checkout`,
      payload,
    );
  },

  /** Removes a product, or moves it to a cheaper plan, at the end of the paid period -- needs Billing:Manage. */
  scheduleProductChange(
    payload: ScheduleProductRequest,
  ): Promise<ScheduledProductChangeResponse> {
    return httpClient.postUnwrapped<ScheduledProductChangeResponse>(
      `${ENDPOINT}/products/schedule`,
      payload,
    );
  },

  withdrawProductChange(product: string): Promise<void> {
    return httpClient.delete<void>(`${ENDPOINT}/products/${product}/schedule`);
  },

  /** The bundles the account may buy or holds, at the price it would pay -- needs Billing:View. */
  getGroups(): Promise<AccountGroupResponse[]> {
    return httpClient.getUnwrapped<AccountGroupResponse[]>(
      `${ENDPOINT}/groups`,
    );
  },

  /** What buying a bundle costs today (the days left of the paid period). Changes nothing -- needs Billing:Manage. */
  quoteGroup(payload: GroupRequest): Promise<PlanGroupQuoteResponse> {
    return httpClient.postUnwrapped<PlanGroupQuoteResponse>(
      `${ENDPOINT}/groups/quote`,
      payload,
      { _skipErrorNotification: true },
    );
  },

  /** Opens the payment gateway's page for a bundle; with no page it is already in effect -- needs Billing:Manage. */
  startGroupCheckout(payload: GroupRequest): Promise<CheckoutStartedResponse> {
    return httpClient.postUnwrapped<CheckoutStartedResponse>(
      `${ENDPOINT}/groups/checkout`,
      payload,
    );
  },

  /** Takes a product on trial, once per product (`trialable` in `getProducts` lists what may be tried) -- needs Billing:Manage. */
  startProductTrial(product: string): Promise<ProductTrialStartedResponse> {
    return httpClient.postUnwrapped<ProductTrialStartedResponse>(
      `${ENDPOINT}/products/${encodeURIComponent(product)}/trial`,
      {},
    );
  },

  /** The add-ons the account holds and those it may buy, at the price it would pay -- needs Billing:View. */
  getAddOns(): Promise<AddOnsResponse> {
    return httpClient.getUnwrapped<AddOnsResponse>(`${ENDPOINT}/addons`);
  },

  /** What an add-on costs today (the days left of the paid period). Changes nothing -- needs Billing:Manage. */
  quoteAddOn(code: string, quantity = 1): Promise<AddOnQuoteResponse> {
    return httpClient.postUnwrapped<AddOnQuoteResponse>(
      `${ENDPOINT}/addons/quote`,
      { code, quantity },
      { _skipErrorNotification: true },
    );
  },

  /** Opens the payment gateway's page; with no page the add-on is already in effect -- needs Billing:Manage. */
  startAddOnCheckout(
    code: string,
    quantity = 1,
  ): Promise<CheckoutStartedResponse> {
    return httpClient.postUnwrapped<CheckoutStartedResponse>(
      `${ENDPOINT}/addons/checkout`,
      { code, quantity },
    );
  },

  /** Holds fewer units of an add-on paid on every renewal from the end of the paid period (0 ends it). */
  scheduleAddOnQuantity(code: string, quantity: number): Promise<void> {
    return httpClient.put<void>(`${ENDPOINT}/addons/${code}/quantity`, {
      quantity,
    });
  },

  /** Keeps the units a scheduled reduction would have removed. */
  keepAddOnQuantity(code: string): Promise<void> {
    return httpClient.delete<void>(`${ENDPOINT}/addons/${code}/quantity`);
  },

  /** Ends an add-on at the end of the paid period. */
  removeAddOn(code: string): Promise<void> {
    return httpClient.delete<void>(`${ENDPOINT}/addons/${code}`);
  },

  keepAddOn(code: string): Promise<void> {
    return httpClient.post<void>(`${ENDPOINT}/addons/${code}/keep`);
  },

  /** Agrees to keep an add-on at its list price when its agreed price ends. */
  acceptAddOnListPrice(code: string): Promise<void> {
    return httpClient.post<void>(
      `${ENDPOINT}/addons/${code}/accept-list-price`,
    );
  },

  /** Where an online payment stands; the server asks the gateway while it's unpaid. */
  getCheckout(checkoutId: string): Promise<CheckoutResponse> {
    return httpClient.getUnwrapped<CheckoutResponse>(
      `${ENDPOINT}/checkout/${checkoutId}`,
      { _skipErrorNotification: true },
    );
  },
};
