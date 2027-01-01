import { CompanyProfileCard } from "./components/company-profile-card/company-profile-card";
import { PlanCard } from "./components/plan-card/plan-card";
import { QuickLinks } from "./components/quick-links/quick-links";
import { StatTiles } from "./components/stat-tiles/stat-tiles";
import { WelcomeBanner } from "./components/welcome-banner/welcome-banner";

/** The Admin app's landing page: who you are, the company at a glance, and where to go next. */
export default function Home() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <WelcomeBanner />
      <StatTiles />
      <QuickLinks />
      <div className="grid gap-6 lg:grid-cols-2">
        <PlanCard />
        <CompanyProfileCard />
      </div>
    </div>
  );
}
