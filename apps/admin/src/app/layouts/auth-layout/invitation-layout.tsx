import { Outlet } from "@tanstack/react-router";
import { SupportContact } from "@onepunch/ui/components/support-contact/support-contact";
import { usePublishedTerms } from "@onepunch/ui/legal/hooks/use-terms-queries";

/**
 * The sign-in card's frame for emailed invitations. Whoever is signed in on this browser may be
 * someone else, or a sign-in that has run out, so nothing here asks for that person's data: a
 * failed renewal would leave for /login and lose the invitation. Keep signed-in queries
 * (useTermsLive, useSubscriptionState, PlanRestrictionModal) out of it.
 */
export default function InvitationLayout() {
  const { data: terms } = usePublishedTerms();
  return (
    <div className="auth-bg min-h-screen flex flex-col items-center justify-center gap-4 p-4">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
      <SupportContact
        variant="inline"
        title="Need help?"
        className="max-w-md text-xs"
      />
      {/* No published Terms: they aren't live. */}
      {terms && (
        <a
          href="/terms"
          target="_blank"
          rel="noreferrer"
          className="text-xs opacity-80"
        >
          Terms of Service
        </a>
      )}
    </div>
  );
}
