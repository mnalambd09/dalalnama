export class ApiResponseError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiResponseError";
    this.status = status;
  }
}

export function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function arrayOf(value, guard = () => true) {
  return Array.isArray(value) ? value.filter(guard) : [];
}

export async function readApiValue(response) {
  let body;
  try {
    body = await response.json();
  } catch {
    throw new ApiResponseError("The server returned invalid JSON.", response.status);
  }

  if (!response.ok) {
    const message = isRecord(body) && typeof body.error === "string"
      ? body.error
      : `Request failed (${response.status}).`;
    throw new ApiResponseError(message, response.status);
  }
  return body;
}

export async function readApiObject(response) {
  const body = await readApiValue(response);
  if (!isRecord(body)) throw new ApiResponseError("The server returned an unexpected response.", response.status);
  return body;
}

export async function fetchApiValue(input, init) {
  return readApiValue(await fetch(input, init));
}

export async function fetchApiObject(input, init) {
  return readApiObject(await fetch(input, init));
}
