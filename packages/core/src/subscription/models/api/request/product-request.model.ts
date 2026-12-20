export interface ProductPlanRequest {
  planCode: string;
}

export interface GroupRequest {
  groupCode: string;
}

export interface ScheduleProductRequest {
  product: string;
  /** The cheaper plan to move to at the end of the paid period. Unset: remove the product then. */
  planCode?: string;
  /** Removing the first product: which of the others becomes the first, when there is more than one. */
  newBaseProduct?: string;
}
