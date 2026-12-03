export class ApiResponseError extends Error {
  readonly status: number;
  constructor(message: string, status?: number);
}
export function isRecord(value: unknown): value is Record<string, unknown>;
export function arrayOf<T>(value: unknown, guard?: (item: unknown) => item is T): T[];
export function readApiValue(response: Response): Promise<unknown>;
export function readApiObject(response: Response): Promise<Record<string, unknown>>;
export function fetchApiValue(input: RequestInfo | URL, init?: RequestInit): Promise<unknown>;
export function fetchApiObject(input: RequestInfo | URL, init?: RequestInit): Promise<Record<string, unknown>>;
