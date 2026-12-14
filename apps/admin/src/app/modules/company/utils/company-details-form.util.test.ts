import { describe, expect, it } from "vitest";
import { toFormValues, toRequest } from "./company-details-form.util";

describe("toFormValues", () => {
  it("shows missing values as empty fields and dates as the day only", () => {
    const values = toFormValues({
      name: "Acme",
      tin: null,
      registrationDate: "2019-05-20T00:00:00",
    });

    expect(values.name).toBe("Acme");
    expect(values.tin).toBe("");
    expect(values.registrationDate).toBe("2019-05-20");
    expect(values.businessPermitExpiry).toBe("");
  });
});

describe("toRequest", () => {
  it("sends blank fields as null so the server clears them, and trims the name", () => {
    const request = toRequest({
      ...toFormValues({ name: "Acme" }),
      name: "  Acme Security ",
      tin: "   ",
      city: "Makati",
      registrationDate: "",
    });

    expect(request.name).toBe("Acme Security");
    expect(request.tin).toBeNull();
    expect(request.city).toBe("Makati");
    expect(request.registrationDate).toBeNull();
  });
});
