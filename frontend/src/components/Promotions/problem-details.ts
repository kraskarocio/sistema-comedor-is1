export type ProblemCode =
  | 'VALIDATION_ERROR'
  | 'JSON_PARSE_ERROR'
  | 'TYPE_MISMATCH'
  | 'DATA_CONFLICT'
  | 'DOMAIN_RULE_VIOLATION'
  | string;

export type ProblemDetails = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: ProblemCode;
  // For validation/domain: array of maps (may contain 'field' or 'object')
  errors?: Array<Record<string, unknown>>;
};

// HttpError thrown by useAuthedFetch
type HttpErrorLike = { status?: number; body?: string };

// --------- parsing & normalization ----------

export function parseProblemFromHttpError(err: unknown): ProblemDetails | null {
  const e = err as HttpErrorLike | undefined;
  if (!e?.body) return null;
  try {
    const json = JSON.parse(e.body);
    if (json && typeof json === 'object' && ('title' in json || 'detail' in json || 'code' in json)) {
      return json as ProblemDetails;
    }
  } catch {
    // body wasn't JSON
  }
  return null;
}

export function problemSummary(p: ProblemDetails): string {
  // Prefer title, fallback to detail, then a generic
  return p.title || p.detail || 'Request failed';
}

/** Returns: field map and global (object-level) messages */
export function problemToMaps(p: ProblemDetails): {
  field: Record<string, string>;
  global: string[];
} {
  const field: Record<string, string> = {};
  const global: string[] = [];

  const items = Array.isArray(p.errors) ? p.errors : [];

  for (const it of items) {
    const fieldName = (it['field'] as string | undefined)?.trim();
    const objectName = (it['object'] as string | undefined)?.trim();
    const message = (it['message'] as string | undefined)?.trim();

    if (fieldName && message && !field[fieldName]) {
      field[fieldName] = message; // first message wins per field
    } else if (objectName && message) {
      global.push(message);
    }
  }

  return { field, global };
}

/** Convenience flags for nested editors */
export function sectionFlags(fieldMap: Record<string, string>) {
  const keys = Object.keys(fieldMap);
  const when = keys.some((k) => k === 'when' || k.startsWith('when.'));
  const action = keys.some((k) => k === 'action' || k.startsWith('action.'));
  return { when, action };
}
