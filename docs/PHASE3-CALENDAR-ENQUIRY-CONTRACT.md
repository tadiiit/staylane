# Confirmed Calendar and Enquiry API Contracts

These frontend integrations are based on the Spring Boot controller mappings and DTOs supplied during integration testing.
All admin requests use the centralized Axios client and therefore attach the browser's stored `Authorization: Bearer <JWT>` token.

## Calendar

### List blocks

`GET /api/admin/calendar?from=2026-12-01&to=2026-12-31`

- Required query parameters: `from`, `to` as ISO `LocalDate` values (`YYYY-MM-DD`).
- Request body: none.
- Response: `List<DateBlockResponse>`.

```json
[
  {
    "id": 1,
    "stayId": 1,
    "startDate": "2026-12-10",
    "endDate": "2026-12-13",
    "reason": "Property maintenance"
  }
]
```

Month view sends the exact month boundaries; week and day views send the visible week/day range.

### Create block

`POST /api/admin/stays/{stayId}/calendar/blocks`

```json
{
  "websiteId": 1,
  "startDate": "2027-01-10",
  "endDate": "2027-01-15",
  "reason": "Postman testing"
}
```

Response is a `DateBlockResponse` containing `id`, `stayId`, `startDate`, `endDate`, and `reason`.

### Delete block

`DELETE /api/admin/calendar/blocks/{blockId}`

The supplied controller returns `void`; check the actual HTTP status from the running server.

## Enquiries

### List

`GET /api/admin/enquiries`

No request body. Response is `List<EnquiryResponse>` with `id`, `websiteId`, `stayId`, `stayName`, `customerName`, `customerEmail`, `customerPhone`, `subject`, `message`, `checkIn`, `checkOut`, `numberOfGuests`, `status`, `createdAt`, and `updatedAt`.

### Details

`GET /api/admin/enquiries/{id}`

No request body. Response is one `EnquiryResponse`.

### Update status

`PATCH /api/admin/enquiries/{id}`

```json
{ "status": "CONTACTED" }
```

Allowed enum values: `NEW`, `CONTACTED`, `INTERESTED`, `CONVERTED`, `CLOSED`.

The supplied `CreateEnquiryRequest` DTO describes fields for creating an enquiry, but no POST controller mapping was supplied, so the frontend does not invent a create endpoint.

## Browser 403 troubleshooting

A successful Postman call confirms that the backend route works with the token used in Postman. The browser is a separate client and must send its own valid `Authorization: Bearer <JWT>` header. In DevTools > Network, open the failed request and verify:

1. Request URL points to the same backend host as Postman.
2. Request Headers contains `Authorization: Bearer ...` (do not share the token value).
3. The browser is signed in with the same user/role as the Postman token.
4. The authenticated principal has one of `ROLE_STORE_ADMIN`, `ROLE_ADMIN`, or `ROLE_STORE_EMPLOYEE`.

A 403 is an authorization denial, not evidence that the endpoint mapping or JSON DTO is incorrect. Do not disable Spring Security to hide it.
