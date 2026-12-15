export interface ProductPlanRequest {
  planCode: string;
}

export interface ScheduleProductRequest {
  product: string;
  /** The cheaper plan to move to at the end of the paid period. Unset: remove the product then. */
  planCode?: string;
}
