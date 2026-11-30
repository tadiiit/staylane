# Phase 4 – Proposed Spring Boot booking API contract

This document is the agreed implementation proposal for the frontend. The booking admin endpoints below do **not** exist yet; implement them in Spring Boot or adjust `src/api/bookings.api.js` if you choose different routes. The public quote endpoint and DTO are based on the controller/records supplied by the project owner.

## 1. Public quote (existing backend contract)

`POST /api/public/stays/{stayId}/quote`

Header: `X-API-KEY: <website-api-key>`

Request:

```json
{
  "checkIn": "2026-12-05",
  "checkOut": "2026-12-08",
  "guests": 2,
  "addons": [{ "addonId": 1, "quantity": 2 }]
}
```

Response fields: `stayId`, `stayName`, `checkIn`, `checkOut`, `nights`, `guests`, `accommodationAmount`, `addonAmount`, `totalAmount`, `currency`.

## 2. Proposed admin endpoints

All endpoints require the existing Bearer JWT and should be protected with the same admin roles as stays/services/add-ons.

- `GET /api/admin/bookings` – return a JSON array of booking response records (or a wrapper with `data`, `items`, `results`, or `content`).
- `GET /api/admin/bookings/{bookingId}` – return one booking response.
- `POST /api/admin/bookings` – create a manual booking and return the created booking response.

The frontend currently does not assume status update/cancellation endpoints. Add them only once business rules and allowed transitions are agreed.

## 3. Suggested create request

```java
public record CreateBookingRequest(
    @NotNull Long stayId,
    @NotNull LocalDate checkIn,
    @NotNull LocalDate checkOut,
    @NotNull @Min(1) Integer guests,
    @NotBlank @Size(max = 160) String customerName,
    @NotBlank @Email @Size(max = 254) String customerEmail,
    @Size(max = 40) String customerPhone,
    @Size(max = 2000) String notes,
    List<@Valid AddonSelection> addons
) {
    public record AddonSelection(
        @NotNull Long addonId,
        @NotNull @Min(1) @Max(50) Integer quantity
    ) {}
}
```

## 4. Suggested response

```java
public record BookingResponse(
    Long id,
    String bookingReference,
    Long stayId,
    String stayName,
    LocalDate checkIn,
    LocalDate checkOut,
    long nights,
    int guests,
    String customerName,
    String customerEmail,
    String customerPhone,
    String notes,
    List<BookingAddonResponse> addons,
    BigDecimal accommodationAmount,
    BigDecimal addonAmount,
    BigDecimal totalAmount,
    String currency,
    String status,
    LocalDateTime createdAt
) {
    public record BookingAddonResponse(Long addonId, String addonName, int quantity, BigDecimal unitPrice, BigDecimal totalAmount) {}
}
```

## 5. Critical backend rules

1. Revalidate `checkIn >= LocalDate.now()` and `checkOut > checkIn` on the server. Use the business/property timezone consistently. Frontend date controls also enforce these rules using local calendar dates (no UTC `toISOString()` conversion).
2. Validate guest count against the selected stay's `maxGuests`.
3. Validate add-on IDs, active state, and quantities. Reject unknown/inactive add-ons.
4. Recalculate accommodation and add-on prices on the server. Never accept `totalAmount`, `accommodationAmount`, `addonAmount`, or unit prices from the browser as authoritative.
5. Check calendar blocks and booking overlap/availability atomically before saving. The Phase 3 calendar block endpoint alone is not a complete booking availability check.
6. Decide and document the booking status enum and transitions (for example `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`) before exposing status mutation endpoints.
7. Return consistent validation errors with a useful `message` field so the frontend can show them.

## 6. API key handling

The quote endpoint requires `X-API-KEY`. The current UI asks an administrator to paste the website's quote key and keeps it in `sessionStorage` for the current browser tab session; it is not written into the source bundle or local storage. This is still visible to the browser user and is suitable only for a deliberately public/client-scoped key. Do not put a privileged server secret in the frontend. A stronger production design is an authenticated admin quote endpoint that derives the website context from the JWT, or a backend-for-frontend proxy that keeps the secret server-side.

## 7. Phase 5 API Management notes

- Backend base URL configurations are stored in browser localStorage (non-secret configuration only) and the active base URL is applied by the centralized Axios request interceptor.
- The website-scoped `X-API-KEY` is stored in sessionStorage under the same tab-session key used by the booking quote form. It is not stored in localStorage or compiled into the frontend bundle.
- The API Management connection test calls the existing `GET /api/auth/store-admin/me` route using the current Bearer token.
- An API-key request operation is intentionally not wired yet: the supplied backend source does not include the key-request endpoint, HTTP method, request DTO, or response DTO. Add this only after those exact contracts are supplied; do not generate keys in React.
