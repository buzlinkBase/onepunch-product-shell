---
"@onepunch/core": minor
---

Add `isServerUnavailable` (`auth/auth-refresh`): whether a refresh failed because the server didn't answer, so a route guard can offer to try again instead of sending a signed-in person to sign in.
