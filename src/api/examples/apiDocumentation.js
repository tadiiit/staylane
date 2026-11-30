export const apiDocumentation = [
  {
    category: "Authentication",
    description: "Store administrator authentication and current-session profile.",
    endpoints: [
      { method: "POST", path: "/api/auth/store-admin/register", title: "Register store administrator", auth: "Public", status: "Backend route supplied", request: '{\n  "name": "Store Admin",\n  "email": "admin@example.com",\n  "password": "••••••••"\n}', response: '{\n  "message": "Registration response depends on backend DTO"\n}', note: "Illustrative payload only. Confirm exact request and response DTO fields in AuthController/AuthService." },
      { method: "POST", path: "/api/auth/store-admin/login", title: "Sign in", auth: "Public", status: "Backend route supplied", request: '{\n  "email": "admin@example.com",\n  "password": "••••••••"\n}', response: '{\n  "accessToken": "<JWT>",\n  "tokenType": "Bearer"\n}', note: "Response fields shown are the fields consumed by this frontend; verify the complete backend response DTO." },
      { method: "GET", path: "/api/auth/store-admin/me", title: "Get current administrator", auth: "Bearer JWT", status: "Backend route supplied", request: "No request body.", response: '{\n  "id": 1,\n  "name": "Store Admin",\n  "email": "admin@example.com",\n  "role": "STORE_ADMIN"\n}', note: "Illustrative response shape. Use the actual UserResponse DTO from the backend." }
    ]
  },
  {
    category: "Public Stays & Quotes",
    description: "Public stay data and quote calculation. The quote contract was supplied for Phase 4.",
    endpoints: [
      { method: "POST", path: "/api/public/stays/{stayId}/quote", title: "Calculate stay quote", auth: "X-API-KEY", status: "Confirmed from supplied controller/DTO", request: '{\n  "checkIn": "2026-12-05",\n  "checkOut": "2026-12-08",\n  "guests": 2,\n  "addons": [{ "addonId": 1, "quantity": 2 }]\n}', response: '{\n  "stayId": 1,\n  "stayName": "Example stay",\n  "nights": 3,\n  "guests": 2,\n  "accommodationAmount": 450.00,\n  "addonAmount": 40.00,\n  "totalAmount": 490.00,\n  "currency": "USD"\n}', note: "Response example is illustrative; the listed fields follow the QuoteResponse described for Phase 4." }
    ]
  },
  {
    category: "Public Services & Add-ons",
    description: "Public catalogue endpoints are not yet confirmed in the supplied backend source.",
    endpoints: [
      { method: "—", path: "Not confirmed", title: "Public services", auth: "To be confirmed", status: "Contract required", request: "No verified request example available.", response: "No verified response example available.", note: "Add the actual controller mapping and DTO before publishing this endpoint." },
      { method: "—", path: "Not confirmed", title: "Public add-ons", auth: "To be confirmed", status: "Contract required", request: "No verified request example available.", response: "No verified response example available.", note: "Add the actual controller mapping and DTO before publishing this endpoint." }
    ]
  },
  {
    category: "Calendar & Enquiries",
    description: "Confirmed from the AdminCalendarController, AdminEnquiryController, and DTOs supplied for this project.",
    endpoints: [
      { method: "GET", path: "/api/admin/calendar?from=2026-12-01&to=2026-12-31", title: "List owner calendar blocks", auth: "Bearer JWT + STORE_ADMIN / ADMIN / STORE_EMPLOYEE", status: "Confirmed backend contract", request: "Query parameters from and to are required ISO dates (YYYY-MM-DD). No request body.", response: '[\n  { "id": 1, "stayId": 1, "startDate": "2026-12-10", "endDate": "2026-12-13", "reason": "Property maintenance" }\n]', note: "Returns List<DateBlockResponse>. Month view now requests the exact first and last dates of the selected month." },
      { method: "POST", path: "/api/admin/stays/{stayId}/calendar/blocks", title: "Create a stay date block", auth: "Bearer JWT + STORE_ADMIN / ADMIN / STORE_EMPLOYEE", status: "Confirmed backend contract", request: '{\n  "websiteId": 1,\n  "startDate": "2027-01-10",\n  "endDate": "2027-01-15",\n  "reason": "Postman testing"\n}', response: '{ "id": 2, "stayId": 1, "startDate": "2027-01-10", "endDate": "2027-01-15", "reason": "Postman testing" }', note: "The stayId is supplied in the URL; websiteId, startDate, endDate and optional reason are sent in JSON." },
      { method: "DELETE", path: "/api/admin/calendar/blocks/{blockId}", title: "Delete a date block", auth: "Bearer JWT + STORE_ADMIN / ADMIN / STORE_EMPLOYEE", status: "Controller mapping supplied", request: "Path parameter blockId. No request body.", response: "204/empty response expected from the void controller method; confirm actual HTTP status in the running backend.", note: "Deletes the selected block for the authenticated owner." },
      { method: "GET", path: "/api/admin/enquiries", title: "List owner enquiries", auth: "Bearer JWT + STORE_ADMIN / ADMIN / STORE_EMPLOYEE", status: "Confirmed backend contract", request: "No request body. The earlier calendar-style JSON body is not used for this GET request.", response: '[\n  { "id": 1, "websiteId": 1, "stayId": 1, "stayName": "Luxury Beach Resort", "customerName": "Rahul Sharma", "customerEmail": "rahul.sharma@example.com", "customerPhone": "+919876543210", "subject": "Room Booking Enquiry", "message": "Please share availability and final price.", "checkIn": "2026-12-10", "checkOut": "2026-12-13", "numberOfGuests": 2, "status": "NEW", "createdAt": "2026-11-30T01:57:45.949049", "updatedAt": "2026-11-30T01:57:45.949049" }\n]', note: "Returns List<EnquiryResponse>; the frontend reads the supplied DTO fields." },
      { method: "GET", path: "/api/admin/enquiries/{id}", title: "Get enquiry details", auth: "Bearer JWT + STORE_ADMIN / ADMIN / STORE_EMPLOYEE", status: "Confirmed backend contract", request: "Path parameter id. No request body.", response: "One EnquiryResponse object with the same fields as the list response.", note: "Used by the enquiry details screen." },
      { method: "PATCH", path: "/api/admin/enquiries/{id}", title: "Update enquiry status", auth: "Bearer JWT + STORE_ADMIN / ADMIN / STORE_EMPLOYEE", status: "Confirmed backend contract", request: '{ "status": "CONTACTED" }', response: "Updated EnquiryResponse object.", note: "Allowed enum values: NEW, CONTACTED, INTERESTED, CONVERTED, CLOSED." },
      { method: "POST", path: "Not supplied", title: "Create public enquiry", auth: "To be confirmed", status: "DTO supplied; controller mapping not supplied", request: "CreateEnquiryRequest fields: customerName, customerEmail, customerPhone, subject, message, stayId, checkIn, checkOut, numberOfGuests.", response: "EnquiryResponse DTO supplied.", note: "The existence of CreateEnquiryRequest alone does not confirm a POST route, so no frontend endpoint is invented." }
    ]
  },
  {
    category: "Admin CRUD",
    description: "Admin resource and booking routes currently used by the frontend. Confirm all mappings, role rules and DTOs in Spring Boot.",
    endpoints: [
      { method: "GET / POST / PUT / DELETE", path: "/api/admin/stays", title: "Manage stays", auth: "Bearer JWT + admin role", status: "Frontend wired; backend verification required", request: "Resource-specific DTO; see backend controller.", response: "Resource-specific DTO; see backend controller.", note: "Item operations append /{id}. Exact DTOs are not reproduced here because they were not supplied." },
      { method: "GET / POST / PUT / DELETE", path: "/api/admin/services", title: "Manage services", auth: "Bearer JWT + admin role", status: "Frontend wired; backend verification required", request: "Resource-specific DTO; see backend controller.", response: "Resource-specific DTO; see backend controller.", note: "Item operations append /{id}. Exact DTOs are not reproduced here because they were not supplied." },
      { method: "GET / POST / PUT / DELETE", path: "/api/admin/addons", title: "Manage add-ons", auth: "Bearer JWT + admin role", status: "Frontend wired; backend verification required", request: "Resource-specific DTO; see backend controller.", response: "Resource-specific DTO; see backend controller.", note: "Item operations append /{id}. Exact DTOs are not reproduced here because they were not supplied." },
      { method: "GET", path: "/api/admin/bookings", title: "List bookings", auth: "Bearer JWT + admin role", status: "Proposed Phase 4 contract — not confirmed", request: "No request body.", response: "Booking list response proposed in docs/PHASE4-BACKEND-CONTRACT.md.", note: "Implement or confirm the Spring Boot controller before relying on this endpoint." },
      { method: "GET / POST", path: "/api/admin/bookings/{id}", title: "Booking details / create booking", auth: "Bearer JWT + admin role", status: "Proposed Phase 4 contract — not confirmed", request: "See docs/PHASE4-BACKEND-CONTRACT.md for the proposed create DTO.", response: "See docs/PHASE4-BACKEND-CONTRACT.md for the proposed response.", note: "The frontend must not treat this as a confirmed backend API until implemented." }
    ]
  }
];
