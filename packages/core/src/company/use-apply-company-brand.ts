import { useEffect } from "react";
import { authStorage } from "../auth/auth-storage";
import { useAuthUser } from "../auth/use-auth-user";
import { useBrandStore } from "../stores/brand.store";
import { useThemeStore } from "../stores/theme.store";
import { useCompanyDetails } from "./use-company-details";

/**
 * Applies the active company's brand -- the color and badge short name set in the Admin app -- in
 * any One Punch app. Mount once inside the signed-in layout: on a company switch it first paints
 * that company's cached color, short name and light/dark mode, then its details load and the
 * server values win.
 * Sign-out resets to default teal and initials.
 */
export function useApplyCompanyBrand(): void {
  const tenantId = useAuthUser()?.tenantId ?? null;
  const { data: company } = useCompanyDetails();
  const setPrimaryColor = useBrandStore((s) => s.setPrimaryColor);
  const setShortName = useBrandStore((s) => s.setShortName);
  const activateBrand = useBrandStore((s) => s.activateTenant);
  const resetBrand = useBrandStore((s) => s.reset);
  const activateMode = useThemeStore((s) => s.activateTenant);
  const companyColor = company?.primaryColor;
  const companyShortName = company?.shortName;
  const loaded = company !== undefined;

  useEffect(() => {
    activateBrand(tenantId);
    activateMode(tenantId);
  }, [tenantId, activateBrand, activateMode]);

  useEffect(() => {
    if (loaded) setPrimaryColor(companyColor);
  }, [loaded, companyColor, tenantId, setPrimaryColor]);

  useEffect(() => {
    if (loaded) setShortName(companyShortName);
  }, [loaded, companyShortName, tenantId, setShortName]);

  // Only a real sign-out resets; a StrictMode remount or reload keeps the persisted color.
  useEffect(
    () => () => {
      if (!authStorage.getUser()) resetBrand();
    },
    [resetBrand],
  );
}
