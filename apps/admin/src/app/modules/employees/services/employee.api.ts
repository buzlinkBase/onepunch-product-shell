import httpClient from "@onepunch/core/http/http-client";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type {
  Employee,
  EmployeeInput,
  EmployeePage,
  EmployeeQuery,
} from "../models/api/employee.model";

const endpoint = () => buildApiUrl(API_PREFIX.tenants, "employees");

// The page shows the server's reason itself (e.g. the plan's limit is reached).
const quiet = { _skipErrorNotification: true };

export const employeeApi = {
  list({ search, ...query }: EmployeeQuery): Promise<EmployeePage> {
    const params = new URLSearchParams({
      includeSeparated: String(query.includeSeparated),
      page: String(query.page),
      pageSize: String(query.pageSize),
    });
    if (search) params.set("search", search);
    return httpClient.getUnwrapped<EmployeePage>(`${endpoint()}?${params}`);
  },

  create(data: EmployeeInput): Promise<Employee> {
    return httpClient.postUnwrapped<Employee>(endpoint(), data, quiet);
  },

  update(id: string, data: EmployeeInput): Promise<Employee> {
    return httpClient.putUnwrapped<Employee>(
      `${endpoint()}/${id}`,
      data,
      quiet,
    );
  },

  remove(id: string): Promise<void> {
    return httpClient.delete<void>(`${endpoint()}/${id}`, quiet);
  },
};
