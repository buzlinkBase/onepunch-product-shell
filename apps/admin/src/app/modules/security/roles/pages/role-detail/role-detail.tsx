import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Form,
  Input,
  Typography,
  Space,
  Tag,
  Collapse,
  Checkbox,
  Divider,
  Empty,
  Tooltip,
  message,
} from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import { SectionNav } from "@onepunch/ui/components/section-nav/section-nav";
import { useIsMobile } from "@onepunch/ui/hooks/use-is-mobile";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useRouteParams } from "@/shared/hooks/use-route-params";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  roleFormSchema,
  type RoleFormValues,
} from "../../models/forms/role-form.schema";
import {
  useRole,
  useCreateRole,
  useUpdateRole,
  useSetRolePermissions,
} from "../../hooks/use-role-queries";
import { usePlanPermissions } from "../../hooks/use-plan-roles";
import type { Permission } from "../../models/api/response/role-response.model";
import {
  ROLE_LABEL,
  compareProducts,
  permissionProduct,
  productLabel,
} from "../../constants/label.const";
import { permissionHint } from "../../constants/permission-hints.const";
import { searchPermissions } from "../../utils/permission-search";
import {
  applyPermissionEdits,
  editPermissions,
  hasPermissionEdits,
  NO_PERMISSION_EDITS,
} from "../../utils/permission-edits";
import { NAVIGATION_BUTTON_LABEL } from "@/shared/constants/navigation.const";
import { useHasPermission } from "@onepunch/core/hooks/use-has-permission";
import { useUnsavedChangesGuard } from "@/shared/hooks/use-unsaved-changes-guard";
import { useEntitlements } from "@onepunch/core/subscription/hooks/use-subscription-queries";
import { FEATURE_KEYS } from "@onepunch/core/constants/entitlement-keys.const";
import { isOptInFeatureOff } from "@/shared/utils/opt-in-feature.util";

const { Title, Text } = Typography;

// Ties the Save button, which sits below the permissions, to the form above them.
const FORM_ID = "role-form";

// Permission feature name -> the opt-in feature that must be on for it to be offered.
const OPT_IN_PERMISSION_FEATURES: Record<string, string> = {
  "Data Backup": FEATURE_KEYS.BACKUP_DATA,
  "Manpower Request": FEATURE_KEYS.RECRUITMENT_CORE,
  "Job Opening": FEATURE_KEYS.RECRUITMENT_CORE,
  Applicant: FEATURE_KEYS.RECRUITMENT_CORE,
  "Job Offer": FEATURE_KEYS.RECRUITMENT_CORE,
  Onboarding: FEATURE_KEYS.RECRUITMENT_CORE,
  "Onboarding Template": FEATURE_KEYS.RECRUITMENT_CORE,
  "Recruitment Analytics": FEATURE_KEYS.RECRUITMENT_CORE,
  Offboarding: FEATURE_KEYS.OFFBOARDING_CORE,
  "Clearance Template": FEATURE_KEYS.OFFBOARDING_CORE,
  "Separation Analytics": FEATURE_KEYS.OFFBOARDING_CORE,
  "Incident Report": FEATURE_KEYS.DISCIPLINE_CORE,
  "Disciplinary Case": FEATURE_KEYS.DISCIPLINE_CORE,
  "Offense Code": FEATURE_KEYS.DISCIPLINE_CORE,
  "Evaluation Template": FEATURE_KEYS.PERFORMANCE_CORE,
  "Evaluation Cycle": FEATURE_KEYS.PERFORMANCE_CORE,
  Evaluation: FEATURE_KEYS.PERFORMANCE_CORE,
  "Performance Analytics": FEATURE_KEYS.PERFORMANCE_CORE,
  "Training Analytics": FEATURE_KEYS.TRAINING_CORE,
  "Discipline Analytics": FEATURE_KEYS.DISCIPLINE_CORE,
  "Training Course": FEATURE_KEYS.TRAINING_CORE,
  "Training Session": FEATURE_KEYS.TRAINING_CORE,
  "Training Record": FEATURE_KEYS.TRAINING_CORE,
};

// A permission label with an info icon + tooltip when there's something to explain.
function WithHint({ hint, children }: { hint?: string; children: ReactNode }) {
  if (!hint) return <>{children}</>;
  return (
    <Tooltip title={hint}>
      <span className="inline-flex items-center gap-1">
        {children}
        <InfoCircleOutlined className="text-(--ant-color-text-tertiary)" />
      </span>
    </Tooltip>
  );
}

export default function RoleDetail() {
  const { id } = useRouteParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { data: selected, isFetching } = useRole(isEdit ? id : undefined);
  const { data: permissions } = usePlanPermissions();
  const { data: entitlements } = useEntitlements();
  const features = entitlements?.entitlements.features;
  const { mutateAsync: add, isPending: isCreating } = useCreateRole();
  const { mutateAsync: update, isPending: isUpdating } = useUpdateRole();
  const { mutateAsync: setPermissions, isPending: isSavingPermissions } =
    useSetRolePermissions();

  const isSystemRole = Boolean(selected?.isSystemRole);
  const readOnly = isEdit && isSystemRole;
  const mayEditDetails = useHasPermission(
    "Tenant Roles:Manage",
    isEdit ? "Roles:Edit" : "Roles:Create",
  );
  const mayEditPermissions = useHasPermission(
    "Tenant Roles:Manage",
    "Roles:Manage",
  );
  const canEditDetails = mayEditDetails && !readOnly;
  const canEditPermissions = mayEditPermissions && isEdit && !readOnly;
  const canSave = canEditDetails || canEditPermissions;
  const isSaving = isCreating || isUpdating || isSavingPermissions;

  const [edits, setEdits] = useState(NO_PERMISSION_EDITS);
  const savedIds = useMemo(
    () => selected?.rolePermissions.map((rp) => rp.permissionId) ?? [],
    [selected],
  );
  const checkedIds = applyPermissionEdits(savedIds, edits);
  const permissionsChanged = hasPermissionEdits(savedIds, edits);
  const [selectedProduct, setSelectedProduct] = useState<string | undefined>();

  const isMobile = useIsMobile();
  const [search, setSearch] = useState("");
  const searching = search.trim() !== "";
  // The groups opened by hand, and those closed while searching (a search opens every match).
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const [closedMatches, setClosedMatches] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: { name: "", description: "" },
  });
  const [name, description] = useWatch({
    control,
    name: ["name", "description"],
  });
  const detailsChanged = isEdit
    ? !!selected &&
      (name !== selected.name || description !== (selected.description ?? ""))
    : isDirty;
  const hasChanges = detailsChanged || permissionsChanged;
  const { allowNavigation } = useUnsavedChangesGuard(hasChanges);

  useEffect(() => {
    if (isEdit && selected) {
      // Newer data fills the fields, except one being edited.
      reset(
        { name: selected.name, description: selected.description ?? "" },
        { keepDirtyValues: true },
      );
    }
  }, [selected, isEdit, reset]);

  const products = useMemo(
    () =>
      [...new Set(permissions.map(permissionProduct))].sort(compareProducts),
    [permissions],
  );
  const activeProduct =
    selectedProduct && products.includes(selectedProduct)
      ? selectedProduct
      : products[0];

  // Only the active system's permissions are listed, or the matches of every system while searching;
  // checkedIds spans them all, so neither ever drops a grant and Save sends them all.
  // A permission tied to an opt-in feature the console hasn't switched on (Data Backup, Recruitment,
  // Offboarding) is hidden.
  const groups = useMemo(() => {
    const byModule = new Map<string, Map<string, Permission[]>>();
    const listed = searching
      ? searchPermissions(permissions, search)
      : permissions.filter((p) => permissionProduct(p) === activeProduct);
    for (const permission of listed) {
      if (
        isOptInFeatureOff(
          OPT_IN_PERMISSION_FEATURES[permission.feature],
          features,
        )
      )
        continue;
      // A match says which system it is in, since the search looks through all of them.
      const group =
        searching && products.length > 1
          ? `${productLabel(permissionProduct(permission))} - ${permission.module}`
          : permission.module;
      const byFeature = byModule.get(group) ?? new Map();
      const list = byFeature.get(permission.feature) ?? [];
      list.push(permission);
      byFeature.set(permission.feature, list);
      byModule.set(group, byFeature);
    }
    return byModule;
  }, [permissions, products, activeProduct, features, searching, search]);

  const onSubmit = async (values: RoleFormValues) => {
    // Enter in a field submits too, even while the button is disabled.
    if (isSaving || (isEdit && (!hasChanges || isFetching))) return;
    try {
      if (isEdit && id) {
        if (detailsChanged) await update({ id, data: values });
        if (permissionsChanged)
          await setPermissions({ id, permissionIds: checkedIds });
        message.success("Role saved");
        allowNavigation();
        navigate({ to: "/security/roles" });
      } else {
        const role = await add(values);
        message.success("Role created. Now tick its permissions.");
        allowNavigation();
        navigate({ to: `/security/roles/${role.id}` });
      }
    } catch {
      // The HTTP layer has shown the error; stay here with the edits so Save can be tried again.
    }
  };

  const editFeature = (ids: string[], checked: string[]) =>
    setEdits((current) => editPermissions(savedIds, current, ids, checked));

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <div>
            <PageTitle
              info={
                readOnly
                  ? "System roles ship with fixed permissions and can't be renamed or re-permissioned."
                  : "Configure the role name, description, and the permissions it grants."
              }
            >
              {!isEdit
                ? ROLE_LABEL.CREATE_TITLE
                : readOnly
                  ? ROLE_LABEL.VIEW_TITLE
                  : ROLE_LABEL.EDIT_TITLE}
            </PageTitle>
          </div>
          <Space>
            <Tag color={!isEdit ? "success" : readOnly ? "blue" : "processing"}>
              {!isEdit ? "New Record" : readOnly ? "System" : "Editing"}
            </Tag>
            <Button onClick={() => navigate({ to: "/security/roles" })}>
              {NAVIGATION_BUTTON_LABEL.BACK}
            </Button>
          </Space>
        </div>
      </div>

      <div className="form-page-body">
        <Form id={FORM_ID} layout="vertical" onFinish={handleSubmit(onSubmit)}>
          <div className="form-grid-2">
            <Form.Item
              label={ROLE_LABEL.ROLE_NAME}
              validateStatus={errors.name ? "error" : ""}
              help={errors.name?.message}
            >
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <Input {...field} disabled={!canEditDetails} />
                )}
              />
            </Form.Item>

            <Form.Item label={ROLE_LABEL.DESCRIPTION}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <Input {...field} disabled={!canEditDetails} />
                )}
              />
            </Form.Item>
          </div>
        </Form>

        {isEdit && (
          <>
            <Divider />
            <Title level={5}>{ROLE_LABEL.PERMISSIONS}</Title>
            <Input.Search
              className="mb-4"
              allowClear
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setClosedMatches([]);
              }}
              placeholder={ROLE_LABEL.SEARCH_PERMISSIONS}
              aria-label={ROLE_LABEL.SEARCH_PERMISSIONS}
            />
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              {!searching && products.length > 1 && activeProduct && (
                <SectionNav
                  groups={[
                    {
                      title: ROLE_LABEL.SYSTEM,
                      items: products.map((product) => ({
                        key: product,
                        label: productLabel(product),
                      })),
                    },
                  ]}
                  active={activeProduct}
                  onChange={setSelectedProduct}
                  isMobile={isMobile}
                />
              )}
              <div className="min-w-0 flex-1">
                {groups.size === 0 ? (
                  <Empty
                    description={
                      searching
                        ? "No permission matches your search"
                        : "No permissions in the catalog"
                    }
                  />
                ) : (
                  <Collapse
                    activeKey={
                      searching
                        ? [...groups.keys()].filter(
                            (key) => !closedMatches.includes(key),
                          )
                        : openGroups
                    }
                    onChange={(keys) => {
                      const open = [keys].flat().map(String);
                      if (searching)
                        setClosedMatches(
                          [...groups.keys()].filter(
                            (key) => !open.includes(key),
                          ),
                        );
                      else setOpenGroups(open);
                    }}
                    items={[...groups.entries()].map(([module, byFeature]) => ({
                      key: module,
                      label: module,
                      children: (
                        <Space direction="vertical" style={{ width: "100%" }}>
                          {[...byFeature.entries()].map(
                            ([feature, featurePermissions]) => {
                              const ids = featurePermissions.map((p) => p.id);
                              const allChecked = ids.every((permId) =>
                                checkedIds.includes(permId),
                              );
                              const someChecked = ids.some((permId) =>
                                checkedIds.includes(permId),
                              );
                              return (
                                <div key={feature}>
                                  <Checkbox
                                    checked={allChecked}
                                    indeterminate={someChecked && !allChecked}
                                    disabled={!canEditPermissions}
                                    onChange={(e) =>
                                      editFeature(
                                        ids,
                                        e.target.checked ? ids : [],
                                      )
                                    }
                                  >
                                    <WithHint hint={permissionHint(feature)}>
                                      <Text strong>{feature}</Text>
                                    </WithHint>
                                  </Checkbox>
                                  <div className="pl-6">
                                    <Checkbox.Group
                                      value={checkedIds}
                                      disabled={!canEditPermissions}
                                      onChange={(values) =>
                                        editFeature(ids, values as string[])
                                      }
                                      options={featurePermissions.map((p) => ({
                                        label: (
                                          <WithHint
                                            hint={permissionHint(
                                              feature,
                                              p.action,
                                            )}
                                          >
                                            {p.action}
                                          </WithHint>
                                        ),
                                        value: p.id,
                                      }))}
                                    />
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </Space>
                      ),
                    }))}
                  />
                )}
              </div>
            </div>
          </>
        )}

        {canSave && (
          <div className="form-action-footer">
            <Space className="form-action-footer-row">
              <Button onClick={() => navigate({ to: "/security/roles" })}>
                {NAVIGATION_BUTTON_LABEL.BACK}
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                form={FORM_ID}
                loading={isSaving}
                disabled={isEdit && (!hasChanges || isFetching)}
              >
                {NAVIGATION_BUTTON_LABEL.SAVE}
              </Button>
            </Space>
          </div>
        )}
      </div>
    </div>
  );
}
