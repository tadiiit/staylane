// Normalize common collection wrappers without assuming any individual DTO fields.
export function toItems(responseData) {
  if (Array.isArray(responseData)) return responseData;
  if (!responseData || typeof responseData !== "object") return [];
  for (const key of ["data", "items", "results", "content"]) {
    if (Array.isArray(responseData[key])) return responseData[key];
  }
  return [];
}

export function getRecordId(record) {
  if (!record || typeof record !== "object") return undefined;
  return record.id ?? record._id ?? record.uuid;
}

export function getErrorMessage(error) {
  const status = error?.response?.status;
  const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
  if (status === 403) {
    return serverMessage || "The backend received this request but denied access (403). Sign in again in this browser and confirm that its Bearer JWT belongs to a user with ROLE_STORE_ADMIN, ROLE_ADMIN, or ROLE_STORE_EMPLOYEE. A successful Postman request uses Postman's token; it does not automatically authenticate this browser session.";
  }
  if (status === 401) {
    return serverMessage || "Your browser session is not authenticated (401). Sign out and sign in again to obtain a fresh Bearer JWT.";
  }
  return serverMessage || error?.message || "Something went wrong. Please try again.";
}

export function prettyLabel(value) {
  return String(value)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^./, (char) => char.toUpperCase());
}
