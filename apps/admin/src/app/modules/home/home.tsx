import { CompanyProfileCard } from "./components/company-profile-card/company-profile-card";
import { PlanCard } from "./components/plan-card/plan-card";
import { QuickLinks } from "./components/quick-links/quick-links";
import { StatTiles } from "./components/stat-tiles/stat-tiles";
import { WelcomeBanner } from "./components/welcome-banner/welcome-banner";

/** The Admin app's landing page: who you are, the company at a glance, and where to go next. */
export default function Home() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <WelcomeBanner />
      <StatTiles />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <QuickLinks />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <PlanCard />
          <CompanyProfileCard />
        </div>
      </div>
    </div>
  );
}
