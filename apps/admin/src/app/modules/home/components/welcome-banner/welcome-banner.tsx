import dayjs from "dayjs";
import { Tag } from "antd";
import { BankOutlined, CalendarOutlined } from "@ant-design/icons";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { useCompanyDetails } from "@onepunch/core/company/use-company-details";
import { HOME_LABEL } from "../../constants/label.const";
import { firstName, greetingFor } from "../../utils/greeting";

/** Home's header: a greeting, the company, today's date and the person's roles. */
export function WelcomeBanner() {
  const user = useAuthUser();
  const { data: company } = useCompanyDetails();
  const now = dayjs();
  const name = firstName(user?.name);
  const companyName = company?.name || user?.tenantName;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-(--border-card) bg-linear-to-br from-(--primary-soft) via-(--bg-surface) to-(--bg-surface) p-6 shadow-(--shadow-card)">
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-(--primary) opacity-10 blur-2xl" />
      <div className="relative flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="m-0 flex items-center gap-2 text-sm text-(--text-muted)">
            <CalendarOutlined />
            {now.format("dddd, MMMM D, YYYY")}
          </p>
          <h1 className="m-0 mt-1 text-2xl font-semibold text-(--text-heading) md:text-3xl">
            {greetingFor(now.hour())}
            {name ? `, ${name}` : ""}
          </h1>
          <p className="m-0 mt-1 text-(--text-secondary)">
            {HOME_LABEL.SUBTITLE}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          {companyName && (
            <span className="flex items-center gap-2 text-base font-medium text-(--text-heading)">
              <BankOutlined className="text-(--primary)" />
              {companyName}
            </span>
          )}
          {user?.roles?.length ? (
            <div className="flex flex-wrap gap-1 md:justify-end">
              {user.roles.map((role) => (
                <Tag key={role} color="processing" className="m-0">
                  {role}
                </Tag>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
