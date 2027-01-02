import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  Permission,
  Role,
} from "../../models/api/response/role-response.model";
import { roleApi } from "../../services/role.api";
import RoleDetail from "./role-detail";

const { navigate, guard, catalog, held } = vi.hoisted(() => ({
  navigate: vi.fn(),
  guard: vi.fn(),
  catalog: { data: [] as unknown[], isLoading: false },
  held: { codes: [] as string[] },
}));

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));
vi.mock("@/shared/hooks/use-route-params", () => ({
  useRouteParams: () => ({ id: "r1" }),
}));
vi.mock("@/shared/hooks/use-unsaved-changes-guard", () => ({
  useUnsavedChangesGuard: (changed: boolean) => {
    guard(changed);
    return { allowNavigation: () => {} };
  },
}));
vi.mock("@/shared/components/page-title/page-title", () => ({
  PageTitle: () => null,
}));
vi.mock("@onepunch/core/hooks/use-has-permission", () => ({
  useHasPermission: (...codes: string[]) =>
    codes.some((code) => held.codes.includes(code)),
}));
vi.mock("@onepunch/core/subscription/hooks/use-subscription-queries", () => ({
  useEntitlements: () => ({ data: undefined }),
}));
vi.mock("../../hooks/use-plan-roles", () => ({
  usePlanPermissions: () => catalog,
}));

const permission = (id: string, action: string): Permission => ({
  id,
  product: "clientportal",
  module: "Client Portal",
  feature: "Billing",
  action,
  code: `clientportal:Billing:${action}`,
  description: "",
});
catalog.data = [permission("view", "View"), permission("manage", "Manage")];

const role = (permissionIds: string[], name = "Limited Admin"): Role => ({
  id: "r1",
  tenantId: "t1",
  name,
  description: "",
  isSystemRole: false,
  rolePermissions: permissionIds.map((permissionId) => ({
    id: permissionId,
    roleId: "r1",
    permissionId,
    permission: permission(permissionId, permissionId),
  })),
});

const box = (name: string) =>
  screen.getByRole("checkbox", { name }) as HTMLInputElement;
const saveButton = () =>
  screen.getByRole("button", { name: /Save/ }) as HTMLButtonElement;
const nameField = () => screen.getAllByRole("textbox")[0] as HTMLInputElement;

async function openRole() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <RoleDetail />
    </QueryClientProvider>,
  );
  await screen.findByDisplayValue("Limited Admin");
  fireEvent.click(screen.getByText("Client Portal"));
  await screen.findByRole("checkbox", { name: "View" });
  return client;
}

describe("RoleDetail", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    navigate.mockClear();
    guard.mockClear();
    held.codes = ["Tenant Roles:Manage"];
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
    vi.spyOn(roleApi, "getById").mockResolvedValue(role(["view"]));
    vi.spyOn(roleApi, "setPermissions").mockResolvedValue();
    vi.spyOn(roleApi, "update").mockImplementation(async (_, data) =>
      role([], data.name),
    );
  });
  afterEach(cleanup);

  it("saves the details and the ticked permissions with one Save", async () => {
    await openRole();
    expect(saveButton().disabled).toBe(true);

    fireEvent.change(nameField(), { target: { value: "Clerk" } });
    fireEvent.click(box("Manage"));
    fireEvent.click(saveButton());

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith({ to: "/security/roles" }),
    );
    expect(roleApi.update).toHaveBeenCalledWith("r1", {
      name: "Clerk",
      description: "",
    });
    expect(roleApi.setPermissions).toHaveBeenCalledWith("r1", [
      "view",
      "manage",
    ]);
  });

  it("warns about unsaved ticks and sends only what changed", async () => {
    await openRole();
    expect(guard).toHaveBeenLastCalledWith(false);
    fireEvent.click(box("Manage"));
    expect(guard).toHaveBeenLastCalledWith(true);

    fireEvent.click(saveButton());
    await waitFor(() => expect(navigate).toHaveBeenCalled());
    expect(roleApi.update).not.toHaveBeenCalled();
  });

  it("shows newer saved data without losing the edits", async () => {
    const client = await openRole();
    fireEvent.change(nameField(), { target: { value: "Clerk" } });
    fireEvent.click(box("Manage"));

    act(() => {
      client.setQueryData(["roles", "r1"], role([], "Renamed elsewhere"));
    });

    await waitFor(() => expect(box("View").checked).toBe(false));
    act(() => {
      client.setQueryData(["roles", "r1"], role(["view"], "Renamed again"));
    });
    await waitFor(() => expect(box("View").checked).toBe(true));
    expect(box("Manage").checked).toBe(true);
    expect(nameField().value).toBe("Clerk");
    expect(guard).toHaveBeenLastCalledWith(true);
  });

  it("stays on the page with the ticks when saving fails", async () => {
    vi.spyOn(roleApi, "setPermissions").mockRejectedValue(new Error("down"));
    await openRole();
    fireEvent.click(box("Manage"));
    fireEvent.click(saveButton());

    await waitFor(() => expect(roleApi.setPermissions).toHaveBeenCalled());
    await waitFor(() => expect(saveButton().disabled).toBe(false));
    expect(box("Manage").checked).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("locks the permissions for someone who may only edit the details", async () => {
    held.codes = ["Roles:Edit"];
    await openRole();
    expect(box("Manage").disabled).toBe(true);
    expect(nameField().disabled).toBe(false);
  });
});
