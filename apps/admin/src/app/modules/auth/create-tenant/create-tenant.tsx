import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Card,
  Checkbox,
  Collapse,
  Form,
  Input,
  Select,
  Typography,
  notification,
} from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { ArrowLeftOutlined, BankOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createTenantFormSchema,
  type CreateTenantFormValues,
} from "./create-tenant-form.schema";
import {
  useCreateTenantMutation,
  useFetchTenantCreationStatus,
} from "@onepunch/core/auth/hooks/use-auth-mutations";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { productCode, signUpProducts } from "@onepunch/core/products/products";
import {
  clearEntryProduct,
  entryProductCode,
} from "@onepunch/core/auth/entry-product";
import { useProductsOnSale } from "@onepunch/core/subscription/hooks/use-product-catalog";
import { TermsAgreementCheckbox } from "@onepunch/ui/legal/components/terms-agreement";
import {
  usePublishedTerms,
  useTermsLive,
} from "@onepunch/ui/legal/hooks/use-terms-queries";
import { pendingTermsAcceptance } from "@onepunch/ui/legal/utils/pending-acceptance";
import { tenantHub } from "@onepunch/core/signalr/tenant-hub.connection";
import { TENANT_FAILED_STATUSES } from "@onepunch/core/signalr/tenant-hub.types";
import type { CreateTenantRequest } from "@onepunch/core/auth/models/request/create-tenant-request.model";
import {
  ADDITIVE_OT_ND_CALCULATION_METHOD,
  COMPANY_POLICY_LABEL,
  DEFAULT_OT_ND_CALCULATION_METHOD,
  OT_ND_CALCULATION_METHOD_OPTIONS,
} from "@/app/modules/setup/company-policy/constants/label.const";
import type { TenantSummary } from "@onepunch/core/auth/models/response/tenant-summary.model";
import {
  BusinessProfileFields,
  IndustryFields,
} from "@/shared/components/company-classification-fields/company-classification-fields";
import {
  ACQUISITION_OTHER_SOURCE,
  ACQUISITION_SOURCE_OPTIONS,
  CLASSIFICATION_LABEL,
} from "@/shared/industry/constants/classification.const";

const { Title, Text } = Typography;

// Picked from dropdowns rather than typed: the required industry pair under the company name,
// the rest in the optional classification section.
const CLASSIFICATION_FIELDS = [
  "industryCode",
  "subIndustryCode",
  "businessType",
  "companySize",
  "acquisitionSource",
  "acquisitionSourceOther",
] as const;

type OptionalFieldName = Exclude<
  keyof CreateTenantFormValues,
  | "tenantName"
  | "agreeToTerms"
  | "otNdCalculationMethod"
  | "products"
  | (typeof CLASSIFICATION_FIELDS)[number]
>;

interface OptionalField {
  name: OptionalFieldName;
  label: string;
  placeholder?: string;
  wide?: boolean;
}

const L = COMPANY_POLICY_LABEL;

const OPTIONAL_SECTIONS: {
  key: string;
  title: string;
  fields: OptionalField[];
}[] = [
  {
    key: "details",
    title: "Company details",
    fields: [
      { name: "tin", label: L.TIN, placeholder: "e.g. 000-000-000-000" },
      { name: "rdoCode", label: L.RDO_CODE, placeholder: "e.g. 044" },
      {
        name: "address",
        label: L.ADDRESS,
        placeholder: "Company address",
        wide: true,
      },
      { name: "contact", label: L.CONTACT, placeholder: "Contact number" },
      { name: "email", label: L.EMAIL, placeholder: "company@example.com" },
    ],
  },
  {
    key: "government",
    title: "Government registration",
    fields: [
      { name: "sssNumber", label: L.SSS_NUMBER },
      { name: "philHealthNumber", label: L.PHILHEALTH_NUMBER },
      { name: "pagIbigNumber", label: L.PAGIBIG_NUMBER },
      {
        name: "authorizedSignatoryName",
        label: L.AUTHORIZED_SIGNATORY_NAME,
      },
      {
        name: "authorizedSignatoryTitle",
        label: L.AUTHORIZED_SIGNATORY_TITLE,
      },
    ],
  },
];

// Blank optional fields are dropped so the server only receives what the user actually entered.
const toRequest = (
  values: CreateTenantFormValues,
  includeProducts: boolean,
): CreateTenantRequest => {
  const request: CreateTenantRequest = {
    tenantName: values.tenantName.trim(),
  };
  // Only the account's first company chooses; and only when there was a choice to make.
  if (includeProducts) request.products = values.products;
  for (const section of OPTIONAL_SECTIONS) {
    for (const { name } of section.fields) {
      const value = values[name]?.trim();
      if (value) request[name] = value;
    }
  }
  for (const name of CLASSIFICATION_FIELDS) {
    const value = values[name]?.trim();
    if (value) request[name] = value;
  }
  // The free-text answer only means something alongside "Other".
  if (request.acquisitionSource !== ACQUISITION_OTHER_SOURCE) {
    delete request.acquisitionSourceOther;
  }
  // The default (Compounded) is what the company gets anyway.
  if (values.otNdCalculationMethod !== DEFAULT_OT_ND_CALCULATION_METHOD) {
    request.otNdCalculationMethod = values.otNdCalculationMethod;
  }
  return request;
};

export default function CreateTenant() {
  const navigate = useNavigate();
  // A tenant stuck in "Provisioning" isn't a dashboard the user can actually go back to yet --
  // only count tenants that have actually finished setup, so a dormant/in-flight request left
  // over from an interrupted creation doesn't wrongly make this look like a "New Company"
  // (rather than first-time "Create Your Company") screen with a Back-to-dashboard link
  // that leads nowhere useful.
  const usableTenants = authStorage
    .getTenants()
    .filter((t) => t.state !== "Provisioning");
  const hasExistingTenants = usableTenants.length > 0;
  const [provisioning, setProvisioning] = useState(false);
  const { mutateAsync: createTenant } = useCreateTenantMutation();
  const fetchCreationStatus = useFetchTenantCreationStatus();
  const { data: terms } = usePublishedTerms();
  const termsLive = useTermsLive();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<CreateTenantFormValues>({
    resolver: zodResolver(createTenantFormSchema(termsLive)),
    defaultValues: {
      tenantName: "",
      industryCode: "",
      subIndustryCode: "",
      agreeToTerms: false,
      otNdCalculationMethod: DEFAULT_OT_ND_CALCULATION_METHOD,
      products: ["hrms"],
    },
  });
  // What the first company may try: only products on sale and deployed, and only worth asking when there is a choice.
  const { data: onSale } = useProductsOnSale(!hasExistingTenants);
  const productChoices = hasExistingTenants ? [] : signUpProducts(onSale ?? []);
  // The product the person came for (the app that sent them here, or a ?product= link) is what they try first.
  const entryProduct = entryProductCode();
  useEffect(() => {
    if (!entryProduct || !onSale) return;
    if (signUpProducts(onSale).some((p) => productCode(p) === entryProduct)) {
      setValue("products", [entryProduct]);
    }
  }, [entryProduct, onSale, setValue]);
  const otNdCalculationMethod = useWatch({
    control,
    name: "otNdCalculationMethod",
  });
  const [
    industryCode,
    subIndustryCode,
    businessType,
    companySize,
    acquisitionSource,
  ] = useWatch({
    control,
    name: [
      "industryCode",
      "subIndustryCode",
      "businessType",
      "companySize",
      "acquisitionSource",
    ],
  });

  // Shared tail of both a fresh submission and resuming an interrupted one: wait for
  // provisioning to finish, reconcile the stored tenant state, then enter the company.
  const waitAndFinalize = useCallback(
    async (tenantId: string, tenantName: string) => {
      setProvisioning(true);
      const { ready, timedOut } = await tenantHub.waitForProvisioning(tenantId);

      let finalReady = ready;

      if (!ready && timedOut) {
        const status = await fetchCreationStatus(tenantId).catch(() => null);

        if (
          status &&
          TENANT_FAILED_STATUSES.includes(status.status.toLowerCase())
        ) {
          setProvisioning(false);
          notification.error({
            message: "Setup failed",
            description: `We couldn't finish setting up "${tenantName}". Please try again.`,
          });
          return;
        }

        finalReady = status?.isReady ?? false;

        if (!finalReady) {
          notification.info({
            message: "Still setting up",
            description:
              "Your company is finishing setup in the background — we'll notify you once it's ready.",
          });
        }
      }

      // Update the stored tenant entry's state now that TenantCreated fired.
      // Do NOT call selectTenant here — membership is not yet "Active" at this
      // point in provisioning, so that endpoint returns 403. The session token
      // from createTenant already has tenantId embedded; the menu-lock + polling
      // in use-tenant-hub will handle unlocking once HrDb is ready.
      const userAfterProvisioning = authStorage.getUser()!;
      const updatedTenants = (userAfterProvisioning.tenants ?? []).map((t) =>
        t.tenantId === tenantId
          ? { ...t, state: finalReady ? "Created" : "Provisioning" }
          : t,
      );
      authStorage.save(authStorage.getToken()!, {
        ...userAfterProvisioning,
        tenants: updatedTenants,
      });

      setProvisioning(false);
      window.location.assign("/dashboard");
    },
    [fetchCreationStatus],
  );

  useEffect(() => {
    if (!authStorage.getToken()) {
      navigate({ to: "/login", replace: true });
      return;
    }

    // A refresh mid-setup used to drop the in-flight request and land back on this blank form
    // (the browser never left /create-tenant, since that only happens after provisioning
    // finishes) -- resume waiting on it instead of making the user retype the name and
    // resubmit. Matched against the session's current tenantId (set by onSubmit's save() right
    // before the wait) so this doesn't also fire for some unrelated stale Provisioning entry
    // still sitting in the cached tenant list from a genuinely abandoned attempt.
    const currentTenantId = authStorage.getTenantId();
    const stuckProvisioning = authStorage
      .getTenants()
      .find(
        (t) => t.state === "Provisioning" && t.tenantId === currentTenantId,
      );
    if (stuckProvisioning) {
      // Deferred a tick so the setProvisioning(true) inside waitAndFinalize doesn't run
      // synchronously within the effect body (react-hooks/set-state-in-effect).
      queueMicrotask(() => {
        void waitAndFinalize(
          stuckProvisioning.tenantId,
          stuckProvisioning.name,
        );
      });
    }
  }, [navigate, waitAndFinalize]);

  const onSubmit = async (values: CreateTenantFormValues) => {
    try {
      // Recorded against the company on the first screen after setup (TermsAcceptanceGate).
      if (terms) pendingTermsAcceptance.set(terms.version);
      // Sent whenever the first company has a product to choose, even a single one: the entry product must reach
      // the API, which otherwise falls back to HRIS.
      const result = await createTenant(
        toRequest(values, !hasExistingTenants && productChoices.length > 0),
      );
      clearEntryProduct();
      const claims = authStorage.getTenantClaims(result.accessToken);
      const currentUser = authStorage.getUser()!;

      // The new tenant's ID — prefer the JWT claim (most authoritative), then
      // fall back to the first entry in result.tenants that isn't already known.
      const existingIds = new Set(
        (currentUser.tenants ?? []).map((t) => t.tenantId),
      );
      const newTenantFromResult = result.tenants.find(
        (t) => !existingIds.has(t.tenantId),
      );
      const tenantId =
        claims.tenantId ??
        newTenantFromResult?.tenantId ??
        result.tenants[0]?.tenantId ??
        null;

      // Build a TenantSummary for the new company so it always appears in the
      // sidebar dropdown, even if the backend omits still-provisioning tenants
      // from the returned list.
      const newEntry: TenantSummary = newTenantFromResult ?? {
        tenantId: tenantId ?? "",
        name: values.tenantName,
        state: "Provisioning",
        roles: currentUser.roles ?? ["Admin"],
        permissions: currentUser.permissions ?? [],
        hrDbStatus: null,
        hrDbReady: false,
      };

      // Merge: existing tenants + new one (deduplicated by tenantId)
      const mergedTenants: TenantSummary[] = tenantId
        ? [
            ...(currentUser.tenants ?? []).filter(
              (t) => t.tenantId !== tenantId,
            ),
            newEntry,
          ]
        : ((result.tenants.length > 0 ? result.tenants : currentUser.tenants) ??
          []);

      authStorage.save(result.accessToken, {
        ...currentUser,
        roles: result.roles,
        permissions: result.permissions,
        tenants: mergedTenants,
        tenantId,
        tenantName: claims.tenantName ?? values.tenantName,
      });

      if (tenantId) {
        await waitAndFinalize(tenantId, values.tenantName);
      } else {
        window.location.assign("/dashboard");
      }
    } catch {
      setProvisioning(false);
      notification.error({
        message: "Couldn't create company",
        description: "Failed to create company. Please try again.",
      });
    }
  };

  const sectionItems = OPTIONAL_SECTIONS.map((section) => ({
    key: section.key,
    label: (
      <span>
        {section.title} <Text type="secondary">(Optional)</Text>
      </span>
    ),
    forceRender: true,
    children: (
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        {section.fields.map((f) => (
          <Form.Item
            key={f.name}
            label={
              <span>
                {f.label} <Text type="secondary">(Optional)</Text>
              </span>
            }
            validateStatus={errors[f.name] ? "error" : ""}
            help={errors[f.name]?.message}
            className={f.wide ? "sm:col-span-2" : undefined}
          >
            <Controller
              name={f.name}
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder={f.placeholder}
                  disabled={provisioning}
                />
              )}
            />
          </Form.Item>
        ))}
      </div>
    ),
  }));

  const classificationItem = {
    key: "classification",
    label: (
      <span>
        {CLASSIFICATION_LABEL.SECTION_CLASSIFICATION}{" "}
        <Text type="secondary">(Optional)</Text>
      </span>
    ),
    forceRender: true,
    children: (
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <BusinessProfileFields
          value={{ businessType, companySize }}
          onChange={(next) => {
            setValue("businessType", next.businessType ?? "");
            setValue("companySize", next.companySize ?? "");
          }}
          disabled={provisioning}
        />
        <Form.Item
          label={CLASSIFICATION_LABEL.HOW_DID_YOU_HEAR}
          className="sm:col-span-2"
        >
          <Select
            allowClear
            disabled={provisioning}
            placeholder="Select one"
            options={ACQUISITION_SOURCE_OPTIONS}
            value={acquisitionSource || undefined}
            onChange={(source) => {
              setValue("acquisitionSource", source ?? "");
              if (source !== ACQUISITION_OTHER_SOURCE) {
                setValue("acquisitionSourceOther", "");
              }
            }}
          />
        </Form.Item>
        {acquisitionSource === ACQUISITION_OTHER_SOURCE && (
          <Form.Item
            label={CLASSIFICATION_LABEL.HOW_DID_YOU_HEAR_OTHER}
            className="sm:col-span-2"
          >
            <Controller
              name="acquisitionSourceOther"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value ?? ""}
                  maxLength={200}
                  disabled={provisioning}
                />
              )}
            />
          </Form.Item>
        )}
      </div>
    ),
  };

  const payrollPolicyItem = {
    key: "payrollPolicy",
    label: (
      <span>
        Payroll policy <Text type="secondary">(Optional)</Text>
      </span>
    ),
    forceRender: true,
    children: (
      <div className="grid grid-cols-1 gap-x-4">
        <Form.Item
          label={L.OT_ND_CALCULATION_METHOD}
          tooltip="Compounded is the DOLE standard. You can change this later in Company Settings."
        >
          <Controller
            name="otNdCalculationMethod"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                disabled={provisioning}
                options={OT_ND_CALCULATION_METHOD_OPTIONS}
              />
            )}
          />
        </Form.Item>
        {otNdCalculationMethod === ADDITIVE_OT_ND_CALCULATION_METHOD && (
          <Alert
            type="warning"
            showIcon
            className="mb-3"
            message={L.ADDITIVE_WARNING}
          />
        )}
      </div>
    ),
  };

  return (
    <Card className="auth-card login-card border-0">
      {hasExistingTenants && (
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate({ to: "/dashboard" })}
          style={{ marginBottom: 12, padding: 0, color: "#6b7280" }}
        >
          Back to dashboard
        </Button>
      )}
      <div className="login-header">
        <div
          className="login-icon-placeholder"
          aria-label="App icon placeholder"
        >
          <BankOutlined />
        </div>
        <Title level={3} className="login-title">
          {hasExistingTenants ? "New Company" : "Create Your Company"}
        </Title>
        <Text className="login-subtitle">
          {provisioning
            ? "Setting up your company — this only takes a moment."
            : hasExistingTenants
              ? "Set up a new company to manage a separate organization."
              : "You don't have an organization yet. Create one to get started."}
        </Text>
      </div>

      <Form layout="vertical" onFinish={handleSubmit(onSubmit)}>
        <Form.Item
          label={
            <span>
              Company Name <Text type="secondary">(Required)</Text>
            </span>
          }
          required
          validateStatus={errors.tenantName ? "error" : ""}
          help={errors.tenantName?.message}
          className="login-form-item"
        >
          <Controller
            name="tenantName"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder="Enter company name"
                size="large"
                disabled={provisioning}
              />
            )}
          />
        </Form.Item>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <IndustryFields
            value={{ industryCode, subIndustryCode }}
            onChange={(next) => {
              // Re-checked as they change only once a submit has shown the errors.
              const options = { shouldValidate: isSubmitted };
              setValue("industryCode", next.industryCode ?? "", options);
              setValue("subIndustryCode", next.subIndustryCode ?? "", options);
            }}
            disabled={provisioning}
            required
            errors={{
              industryCode: errors.industryCode?.message,
              subIndustryCode: errors.subIndustryCode?.message,
            }}
          />
        </div>

        {productChoices.length > 1 && (
          <Form.Item
            label="Products to try"
            validateStatus={errors.products ? "error" : ""}
            help={
              errors.products?.message ??
              "You can add or remove products later from Billing."
            }
            className="login-form-item"
          >
            <Controller
              name="products"
              control={control}
              render={({ field }) => (
                <Checkbox.Group
                  value={field.value}
                  onChange={field.onChange}
                  disabled={provisioning}
                  options={productChoices.map((p) => ({
                    value: productCode(p),
                    label: p.name,
                  }))}
                />
              )}
            />
          </Form.Item>
        )}

        <Collapse
          ghost
          className="mb-4"
          items={[
            ...sectionItems.slice(0, 1),
            classificationItem,
            ...sectionItems.slice(1),
            payrollPolicyItem,
          ]}
        />

        {termsLive && (
          <Controller
            name="agreeToTerms"
            control={control}
            render={({ field }) => (
              <TermsAgreementCheckbox
                checked={field.value}
                onChange={field.onChange}
                onBehalfOfCompany
                error={errors.agreeToTerms?.message}
              />
            )}
          />
        )}

        <Form.Item className="mb-0!">
          <Button
            type="primary"
            htmlType="submit"
            loading={isSubmitting || provisioning}
            disabled={provisioning}
            block
            size="large"
          >
            {provisioning
              ? "Setting up company…"
              : hasExistingTenants
                ? "Create Company"
                : "Create Company"}
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
