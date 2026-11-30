# Staylane — Booking Management Platform

Staylane is a React + Vite + JavaScript/JSX booking management frontend integrated with the existing Spring Boot backend.

## Configuration

Copy `.env.example` to `.env` and edit:

- `VITE_APP_URL`: public frontend URL.
- `VITE_API_BASE_URL`: Spring Boot backend origin, local default `http://localhost:8080`.
- `VITE_BRAND_NAME`: editable company name.
- `VITE_BRAND_TAGLINE`: editable tagline.

The product brand is **Staylane**. Branding is centralized in `src/config/brand.js`; `VITE_BRAND_NAME` can still override the displayed name when intentionally white-labelling the app. API origin is centralized in `src/config/env.js`.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Phase 1

- Public landing, Explore and Features pages
- Authentication screens and protected-route foundation
- React Router and centralized Axios configuration

## Phase 2

- Responsive protected dashboard shell
- Dashboard overview with live counts from confirmed admin list endpoints
- Stays, Services and Add-ons list, search, details, create, edit and delete interfaces
- React Query caching and invalidation
- Loading, empty, error and confirmation states

## Phase 3

### Calendar and date blocking

- Month, week and day calendar views
- Calendar data loaded from `GET /api/admin/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD` using the visible calendar range
- Stay selector and date-block submission to `POST /api/admin/stays/{id}/calendar/blocks` with the confirmed `websiteId`, `startDate`, `endDate`, and optional `reason` request fields
- Existing block removal through `DELETE /api/admin/calendar/blocks/{id}` when the response exposes a block identifier
- Calendar refresh after successful mutations; no optimistic availability updates
- Status color mapping for available, booked, blocked and pending entries when those statuses are present in backend data

### Enquiries

- Enquiry list from `GET /api/admin/enquiries`
- Search and status filtering using fields returned by the backend
- Enquiry detail from `GET /api/admin/enquiries/{id}`
- Update request through `PATCH /api/admin/enquiries/{id}`
- Query invalidation and user feedback after updates

## Backend contract notes — important

The supplied calendar controller and DTOs confirm the required `from` and `to` query parameters, `DateBlockResponse` fields (`id`, `stayId`, `startDate`, `endDate`, `reason`), and `CreateDateBlockRequest` fields (`websiteId`, `startDate`, `endDate`, `reason`). Enquiry response/PATCH DTOs and allowed status values are still not confirmed.

To avoid silently inventing backend fields:

- Calendar block creation uses form fields matching the confirmed DTO. The route stay ID and request `websiteId` are entered separately because the supplied contract does not establish that they are the same identifier.
- Enquiry updates use a JSON PATCH body editor. Enter the exact fields and status values accepted by the backend.
- Calendar and enquiry views tolerate common response wrappers and common date/status/id field names, but cannot guarantee exact rendering until the backend DTOs are supplied.
- If the backend response uses different property names, update the normalization helpers in the corresponding page after confirming the DTO.

The frontend does not fabricate bookings, availability, enquiries, or successful API responses. A successful UI notification is shown only after the API call succeeds.

## Calendar authorization troubleshooting

The calendar GET request now supplies both required date parameters. A missing `from` or `to` parameter causes a Spring MVC 400 response and is separate from a 403 Forbidden response.

The controller-level `@PreAuthorize("hasAnyRole('STORE_ADMIN', 'ADMIN', 'STORE_EMPLOYEE')")` requires the authenticated principal to have one of these authorities with Spring's `ROLE_` prefix (for example `ROLE_STORE_ADMIN`). If the corrected request still returns 403, inspect the logged-in user's role and the authorities returned by `CustomDetailsService`; confirm that the account is not assigned a customer role and that the JWT authentication filter creates the expected `ROLE_STORE_ADMIN`, `ROLE_ADMIN`, or `ROLE_STORE_EMPLOYEE` authority. Do not remove the authorization rule to hide the error.

## Existing authentication and CORS

The frontend sends the stored JWT as a Bearer token. Configure Spring Security CORS to allow the actual frontend origin. Do not enable cookie credentials unless the backend authentication design uses cookies.

## Next phases

- Phase 4: booking list, booking details and manual booking creation (booking creation endpoint and DTO must first be confirmed).
- Phase 5: API management and API key request integration (do not generate keys in the frontend).
- Phase 6: responsive QA, integration testing, security review and production build verification.

## Phase 4 – Booking management

Phase 4 adds the dashboard booking list, search/status/check-in date filters, manual booking creation, quote calculation through the supplied public quote endpoint, and a booking detail view. The booking admin endpoints are proposed and documented in [`docs/PHASE4-BACKEND-CONTRACT.md`](docs/PHASE4-BACKEND-CONTRACT.md); they must be implemented in Spring Boot before the new list/create/detail requests can succeed.

### Proposed admin API

- `GET /api/admin/bookings`
- `GET /api/admin/bookings/{bookingId}`
- `POST /api/admin/bookings`

### Existing quote API used by the form

- `POST /api/public/stays/{stayId}/quote`
- Header: `X-API-KEY`
- Body: `checkIn`, `checkOut`, `guests`, `addons: [{ addonId, quantity }]`

The create form requests the quote key at runtime and stores it only in the current browser tab's `sessionStorage`. Do not enter a privileged secret here; a public/client-scoped key is still visible to the browser user. For production, prefer an authenticated admin quote endpoint or a server-side proxy that keeps secrets off the client.

The frontend prevents past check-in dates using local calendar dates, requires check-out after check-in, and checks the selected stay's `maxGuests` before requesting a quote. The backend must repeat all validation and recalculate prices itself, including availability/overlap checks. See the contract document for suggested Java DTOs and server-side rules.


## Phase 5 – API Management

The dashboard now includes:

- `/dashboard/api-management` for backend URL configurations, environment selection, connection testing, and website-scoped API key session management.
- `/dashboard/api-management/documentation` for searchable API references and copyable request/response examples.
- A centralized Axios client that uses the selected backend base URL.

Backend URL configuration is saved in browser localStorage. The website quote API key is kept in sessionStorage only and is shared with the Phase 4 booking quote form. Never use a privileged server secret in browser code.

The API-key request action remains disabled until the backend key-request endpoint and exact request/response DTO are supplied. See `docs/PHASE5-API-MANAGEMENT.md` and `docs/PHASE4-BACKEND-CONTRACT.md`.

## Calendar and enquiry backend integration

The calendar and enquiry modules now follow the supplied Spring Boot controller contracts. See `docs/PHASE3-CALENDAR-ENQUIRY-CONTRACT.md` for exact routes, query parameters, request bodies, response fields, and browser-side 403 troubleshooting. The month calendar query uses exact month boundaries, and enquiry status updates send `{ "status": "CONTACTED" }` using the backend enum values.

If Postman succeeds but the browser receives 403, compare the browser request's backend URL and Bearer JWT identity/role with the successful Postman request. Never share the token itself. The frontend now preserves the stored session on non-401 failures so a transient error or a 403 does not automatically erase the token.
