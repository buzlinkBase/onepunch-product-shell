import { Outlet } from "@tanstack/react-router";
import { PlanRestrictionModal } from "@onepunch/ui/subscription/components/plan-restriction-modal";
import { TermsLink } from "@onepunch/ui/legal/components/terms-link";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";

export default function AuthLayout() {
  return (
    <div className="auth-bg min-h-screen flex flex-col items-center justify-center gap-4 p-4">
      <div className="w-full max-w-md has-[.auth-card-wide]:max-w-2xl">
        <Outlet />
      </div>
      {/* Sign-in trouble, a closure link, a new company: always a way to reach support. */}
      <SupportContact
        variant="inline"
        title="Need help?"
        className="max-w-md text-xs"
      />
      {/* The Terms page is its own public route; hidden while the Terms aren't live. */}
      <TermsLink className="text-xs opacity-80">Terms of Service</TermsLink>
      {/* e.g. creating a company past the plan's limit (/create-tenant) */}
      <PlanRestrictionModal />
    </div>
  );
}
