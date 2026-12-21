export const EMPLOYEE_LABEL = {
  TITLE: "Employees",
  INFO: "The people who work for this company.",
  ADD: "Add employee",
  EDIT: "Edit employee",
  DELETE: "Delete",
  SAVE: "Save",
  CANCEL: "Cancel",
  SEARCH: "Search name, number or email",
  SHOW_SEPARATED: "Show separated",
  EMPLOYEE_NO: "Employee no.",
  NAME: "Name",
  FIRST_NAME: "First name",
  MIDDLE_NAME: "Middle name",
  LAST_NAME: "Last name",
  SUFFIX: "Suffix",
  EMAIL: "Email",
  MOBILE: "Mobile",
  BRANCH: "Branch",
  DEPARTMENT: "Department",
  POSITION: "Position",
  HIRE_DATE: "Hire date",
  STATUS: "Status",
  ACTIVE: "Active",
  SEPARATED: "Separated",
  SEPARATED_HINT: "Separated employees don't count toward your plan's limit.",
  NONE: "None",
  LOADING: "Loading…",
  RETRY: "Try again",
  SAVED: "Employee saved",
  DELETED: "Employee deleted",
  SAVE_FAILED: "Couldn't save the employee",
  DELETE_FAILED: "Couldn't delete the employee",
  LOAD_FAILED: "Couldn't load the employees",
  TRY_AGAIN: "Please try again.",
  STATUS_IN_HRIS: "Separate or rehire in HRIS.",
} as const;

/** What a unit field says when it can't show the employee's branch, department or position. */
export const unitMessages = (label: string) => {
  const unit = label.toLowerCase();
  return {
    unknown: `Unknown ${unit}`,
    failed: `Couldn't load the ${unit} list.`,
    removed: `This ${unit} no longer exists. Choose another.`,
  };
};
