import { Card, Descriptions, Tag, Typography } from "antd";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";

const { Title, Text } = Typography;

export default function Home() {
  const user = useAuthUser();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div>
        <Title level={3} className="!mb-1">
          Welcome{user?.name ? `, ${user.name}` : ""}
        </Title>
        <Text type="secondary">
          Company, users, roles and subscription settings will appear here as
          they move out of HRIS.
        </Text>
      </div>

      <Card title="Your session">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
          <Descriptions.Item label="Company">
            {user?.tenantName ?? "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Roles">
            {user?.roles?.length
              ? user.roles.map((role) => <Tag key={role}>{role}</Tag>)
              : "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Companies">
            {user?.tenants?.length ?? 0}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}
