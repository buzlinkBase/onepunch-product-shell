import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { authStorage } from "@onepunch/core/auth/auth-storage";
import { withCompany } from "@onepunch/core/auth/adopt-company-from-url";
import { productUrl } from "@onepunch/core/products/products";

/**
 * Opens the screen a record is added on in a new tab, so the form stays as it is,
 * and reloads the list on return.
 */
export function useAddInNewTab(path: string, queryKey: QueryKey) {
  const queryClient = useQueryClient();
  return () => {
    const url = productUrl("admin", path);
    if (!url) return;
    window.addEventListener(
      "focus",
      () => void queryClient.invalidateQueries({ queryKey }),
      { once: true },
    );
    window.open(
      withCompany(url, authStorage.getUser()?.tenantId),
      "_blank",
      "noopener,noreferrer",
    );
  };
}
