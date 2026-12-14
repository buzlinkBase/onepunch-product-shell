import httpClient from "../http/http-client";
import { PLATFORM_API_PREFIX, buildApiUrl } from "../http/api-url.util";
import type { Person, PersonInput } from "./person.model";

const ENDPOINT = buildApiUrl(PLATFORM_API_PREFIX.tenants, "people");

// The pages show the server's reason themselves (e.g. an employee number already in use).
const quiet = { _skipErrorNotification: true };

/** The current company's people, owned by Tenant Service. */
export const peopleApi = {
  list(): Promise<Person[]> {
    return httpClient.getUnwrapped<Person[]>(ENDPOINT);
  },

  /** Admin app only. */
  create(data: PersonInput): Promise<Person> {
    return httpClient.postUnwrapped<Person>(ENDPOINT, data, quiet);
  },

  /** Admin app only. */
  update(id: string, data: PersonInput): Promise<Person> {
    return httpClient.putUnwrapped<Person>(`${ENDPOINT}/${id}`, data, quiet);
  },
};
