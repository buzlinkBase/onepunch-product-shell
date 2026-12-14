/**
 * The basic details of one person in a company, shared by every One Punch app. Pay, government
 * IDs, leave and attendance are not here: each app keeps its own details under the same `id`.
 */
export interface Person {
  id: string;
  employeeNumber: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  /** Work email. */
  email?: string | null;
  branchId?: string | null;
  departmentId?: string | null;
  positionId?: string | null;
  /** False once the person has left. They stay listed so past records still name them. */
  isActive: boolean;
}

export type PersonInput = Omit<Person, "id">;
