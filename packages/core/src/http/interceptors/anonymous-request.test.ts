import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authStorage } from "../../auth/auth-storage";
import { refreshAccessToken } from "../../auth/auth-refresh";
import { applyAuthInterceptor } from "./auth.interceptor";

vi.mock("../../auth/auth-refresh", () => ({ refreshAccessToken: vi.fn() }));

const base64url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/=+$/, "");
const expiredToken = `${base64url({ alg: "none" })}.${base64url({ exp: 1 })}.sig`;

function client() {
  const instance = axios.create({
    adapter: async (config) => ({
      data: config.headers.Authorization ?? null,
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    }),
  });
  applyAuthInterceptor(instance);
  return instance;
}

// An emailed invitation opened in a browser whose sign-in has run out: renewing it would fail and
// send the person to /login instead of the invitation.
describe("requests marked _anonymous", () => {
  beforeEach(() => {
    vi.mocked(refreshAccessToken).mockReset().mockResolvedValue("renewed");
    authStorage.save(expiredToken, {
      email: "someone@example.com",
      name: "Someone",
      roles: [],
      permissions: [],
    });
  });

  it("neither renew nor send the sign-in this browser holds", async () => {
    const { data } = await client().get("/preview", { _anonymous: true });
    expect(data).toBeNull();
    expect(refreshAccessToken).not.toHaveBeenCalled();
  });

  it("leaves every other request renewing it as before", async () => {
    const { data } = await client().get("/employees");
    expect(data).toBe("Bearer renewed");
  });
});
