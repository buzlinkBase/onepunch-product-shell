import { HelpCenter as SharedHelpCenter } from "@onepunch/ui/help/help-center";
import { PageTitle } from "@/shared/components/page-title/page-title";
import { useHelpArticles } from "../../hooks/use-help-articles";
import { HELP_AUDIENCES } from "../../constants/help-audiences.const";

/** The Admin app's user manual: signing in, the company, its organization, users and billing. */
export default function HelpCenter() {
  const articles = useHelpArticles();
  return (
    <SharedHelpCenter
      articles={articles}
      audiences={HELP_AUDIENCES}
      title={<PageTitle>Help Center</PageTitle>}
    />
  );
}
