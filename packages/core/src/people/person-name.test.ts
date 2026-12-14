import { describe, expect, it } from "vitest";
import { personName } from "./person-name";

describe("personName", () => {
  it("lists the last name first with a middle initial", () => {
    expect(
      personName({
        firstName: "Juan",
        middleName: "santos",
        lastName: "Dela Cruz",
      }),
    ).toBe("Dela Cruz, Juan S.");
  });

  it("leaves the initial out when there is no middle name", () => {
    expect(
      personName({ firstName: "Ana", middleName: " ", lastName: "Reyes" }),
    ).toBe("Reyes, Ana");
  });
});
