import { col, fn, literal } from 'sequelize';

function coalesced(column: string) {
  return fn('COALESCE', col(column), literal("'{}'::uuid[]"));
}

export function appendUuid(column: string, value: string) {
  return fn('array_append', coalesced(column), value);
}

export function removeUuid(column: string, value: string) {
  return fn('array_remove', coalesced(column), value);
}
