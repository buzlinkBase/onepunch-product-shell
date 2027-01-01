import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CreateTenant from "./create-tenant";

const mocks = vi.hoisted(() => {
  vi.stubEnv("VITE_PRODUCT_URL_HRIS", "https://hris.test");
  vi.stubEnv("VITE_PRODUCT_URL_ACCOUNTING", "https://accounting.test");
  vi.stubEnv("VITE_PRODUCT_URL_WATERWORKS", "https://water.test");
  return {
    create: vi.fn(),
    allowance: { canCreate: true, products: null as string[] | null },
  };
});

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn() }));
vi.mock("@onepunch/core/auth/hooks/use-auth-mutations", () => ({
  useCreateTenantMutation: () => ({ mutateAsync: mocks.create }),
  useFetchTenantCreationStatus: () => vi.fn(),
  useLogoutMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));
vi.mock("@onepunch/core/subscription/hooks/use-company-allowance", () => ({
  useCompanyAllowance: () => ({ data: mocks.allowance, isLoading: false }),
}));
vi.mock("@onepunch/core/subscription/hooks/use-product-catalog", () => ({
  useProductsOnSale: () => ({ data: ["hrms", "accounting", "waterworks"] }),
}));
vi.mock("@onepunch/ui/legal/hooks/use-terms-queries", () => ({
  usePublishedTerms: () => ({ data: undefined }),
  useTermsLive: () => false,
}));
vi.mock("@/shared/industry/hooks/use-industry-queries", () => ({
  useIndustries: () => ({
    data: [
      {
        code: "utilities",
        name: "Utilities",
        subIndustries: [{ code: "water", name: "Water" }],
      },
    ],
    isLoading: false,
  }),
}));

const renderPage = () =>
  render(<CreateTenant />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  });

const app = (name: string) =>
  screen.getByLabelText<HTMLInputElement>(new RegExp(name));

const pick = async (index: number, option: string) => {
  fireEvent.mouseDown(document.querySelectorAll('[role="combobox"]')[index]);
  fireEvent.click(await screen.findByTitle(option));
};

const fillAndSubmit = async () => {
  fireEvent.change(screen.getByLabelText("Company name"), {
    target: { value: "Acme Water" },
  });
  await pick(0, "Utilities");
  await pick(1, "Water");
  fireEvent.click(screen.getByText("Create Company"));
};

describe("CreateTenant", () => {
  beforeEach(() => {
    mocks.create.mockReset().mockRejectedValue(new Error("stop here"));
    mocks.allowance.products = null;
    // jsdom has neither, and antd asks for both.
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
    }));
  });

  it("lets the owner choose when no apps were picked for them", async () => {
    renderPage();
    expect(app("HRIS").checked).toBe(true);
    expect(app("Accounting").disabled).toBe(false);

    fireEvent.click(app("Water Works"));
    await fillAndSubmit();

    await waitFor(() =>
      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          tenantName: "Acme Water",
          products: ["hrms", "waterworks"],
        }),
      ),
    );
  });

  it("shows picked apps selected, and disables them all", async () => {
    mocks.allowance.products = ["waterworks"];
    renderPage();

    expect(app("Water Works").checked).toBe(true);
    expect(app("HRIS").checked).toBe(false);
    for (const name of ["HRIS", "Accounting", "Water Works"]) {
      expect(app(name).disabled).toBe(true);
    }
    expect(screen.getByText(/chosen for your account/)).toBeTruthy();

    await fillAndSubmit();
    await waitFor(() =>
      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({ products: ["waterworks"] }),
      ),
    );
  });

  it("leaves the payroll policy to the default", async () => {
    renderPage();
    expect(screen.queryByText("Payroll policy")).toBeNull();
    await fillAndSubmit();
    await waitFor(() => expect(mocks.create).toHaveBeenCalled());
    expect(mocks.create.mock.calls[0][0]).not.toHaveProperty(
      "otNdCalculationMethod",
    );
  });

  it("opens a closed section that has an error", async () => {
    renderPage();
    const header = screen
      .getByText("Company details")
      .closest('[role="button"]')!;
    expect(header.getAttribute("aria-expanded")).toBe("false");
    fireEvent.change(screen.getByPlaceholderText("company@example.com"), {
      target: { value: "not-an-email" },
    });
    await fillAndSubmit();
    await waitFor(() =>
      expect(header.getAttribute("aria-expanded")).toBe("true"),
    );
    expect(mocks.create).not.toHaveBeenCalled();
  });
});
