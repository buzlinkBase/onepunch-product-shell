/** The basic employee record Tenant Service keeps for every product. */
export interface EmployeeInput {
  employeeNo: string | null;
  firstName: string;
  middleName: string | null;
  lastName: string;
  suffix: string | null;
  email: string | null;
  mobile: string | null;
  branchId: string | null;
  departmentId: string | null;
  positionId: string | null;
  /** YYYY-MM-DD */
  hireDate: string | null;
  isSeparated: boolean;
}

export interface Employee extends EmployeeInput {
  id: string;
}

export interface EmployeePage {
  items: Employee[];
  total: number;
}

export interface EmployeeQuery {
  search: string;
  includeSeparated: boolean;
  page: number;
  pageSize: number;
}
