import { useQuery } from "@tanstack/react-query";
import { authStorage } from "../../auth/auth-storage";
import httpClient from "../../http/http-client";
import { PLATFORM_API_PREFIX, buildApiUrl } from "../../http/api-url.util";

const CATALOG_URL = buildApiUrl(PLATFORM_API_PREFIX.tenants, "catalog");

/**
 * The products a new customer may choose to try (API codes, HRIS first). Asked while creating the first
 * company, before there is one -- it needs the person signed in, nothing more. A failure just means no
 * choice is offered: the company is created for HRIS, as it always was.
 */
export function useProductsOnSale(enabled = true) {
  return useQuery({
    queryKey: ["catalog", "products-on-sale"],
    queryFn: async () => {
      try {
        return await httpClient.getUnwrapped<string[]>(
          `${CATALOG_URL}/products`,
          { _skipErrorNotification: true },
        );
      } catch {
        return [];
      }
    },
    enabled: enabled && !!authStorage.getToken(),
    staleTime: 5 * 60 * 1000,
  });
}
