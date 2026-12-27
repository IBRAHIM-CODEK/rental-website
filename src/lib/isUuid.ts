// True for a database id like "3f2c9a10-5b7e-4c1d-9a2b-0e8f6d4c2a1b".
// Pages that take an id from the address check it first: a mistyped
// link then shows "not found" instead of asking the database a question
// it can only answer with an error.
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}
