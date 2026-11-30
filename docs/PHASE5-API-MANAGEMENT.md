# Phase 5 – API Management

## Implemented

- Added `/dashboard/api-management` and a separate `/dashboard/api-management/documentation` page.
- Added multiple backend configurations with name, base URL, and Development/Production environment.
- Added active backend selection, edit, remove/disconnect, and authenticated connection test.
- Centralized Axios client now reads the active backend base URL for API requests.
- Added website quote-key field with show/hide, save, and clear controls. The key is kept in sessionStorage and shares the same key as the Phase 4 quote form.
- Added searchable API reference grouped by Authentication, Public Stays & Quotes, Public Services & Add-ons, Calendar & Enquiries, and Admin CRUD.
- Added copy-to-clipboard for request and response examples.
- Marked proposed/unverified endpoint contracts clearly.

## Backend dependency still required

The API-key request endpoint and its exact request/response DTO were not present in the supplied Spring Boot code/contracts. The UI therefore shows the request-key state but intentionally disables the network action rather than inventing an endpoint or payload. Provide the key-request controller/service/DTO to complete that integration.

## Storage and security

- Backend URLs and configuration labels: localStorage (not secret).
- Website API key: sessionStorage only; cleared when the browser tab session ends.
- Bearer token: existing authentication flow unchanged.
- Never place privileged server-side API secrets in the frontend. Browser session storage is readable by page JavaScript and is suitable only for a deliberately browser-visible website-scoped key.

## Connection test behavior

The test performs `GET /api/auth/store-admin/me` against the selected URL with the current Bearer token. A 200 indicates the authenticated profile endpoint responded. A 401 indicates a rejected/missing token; a 403 indicates the server was reached but the current principal lacks permission. This is not a test of the public website API key.
