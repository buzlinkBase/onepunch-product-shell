import { Button, Card, Progress, Skeleton } from "antd";
import { CheckCircleFilled } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import { useCompanyDetails } from "@onepunch/core/company/use-company-details";
import { HOME_LABEL } from "../../constants/label.const";
import { profileCompleteness } from "../../utils/profile-completeness";

/** How many missing details the card names before "and N more". */
const MISSING_SHOWN = 4;

/** How complete the company's shared profile is, with what's still empty. */
export function CompanyProfileCard() {
  const navigate = useNavigate();
  const { data, isLoading } = useCompanyDetails();

  if (isLoading || !data) {
    return (
      <Card title={HOME_LABEL.PROFILE} size="small">
        <Skeleton active paragraph={{ rows: 2 }} />
      </Card>
    );
  }

  const { percent, missing } = profileCompleteness(data);
  const complete = missing.length === 0;

  return (
    <Card title={HOME_LABEL.PROFILE} size="small">
      <div className="flex items-center gap-4">
        <Progress
          type="circle"
          percent={percent}
          size={72}
          status={complete ? "success" : "active"}
        />
        <div className="min-w-0 flex-1 text-sm">
          {complete ? (
            <span className="flex items-center gap-2 text-(--text-secondary)">
              <CheckCircleFilled className="text-(--primary)" />
              {HOME_LABEL.PROFILE_COMPLETE}
            </span>
          ) : (
            <>
              <div className="text-(--text-secondary)">
                {HOME_LABEL.PROFILE_MISSING}
              </div>
              <div className="text-(--text-heading)">
                {missing.slice(0, MISSING_SHOWN).join(", ")}
                {missing.length > MISSING_SHOWN &&
                  ` ${HOME_LABEL.PROFILE_MORE(missing.length - MISSING_SHOWN)}`}
              </div>
            </>
          )}
        </div>
      </div>
      <Button
        block
        type={complete ? "default" : "primary"}
        className="mt-4"
        onClick={() => navigate({ to: "/company" })}
      >
        {complete ? HOME_LABEL.PROFILE_VIEW : HOME_LABEL.PROFILE_EDIT}
      </Button>
    </Card>
  );
}
