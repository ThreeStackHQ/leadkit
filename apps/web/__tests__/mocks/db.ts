/**
 * In-memory mock of @leadkit/db for integration testing.
 * Simulates Drizzle ORM query builder pattern with actual data storage.
 */

// ─── Column ref type ───────────────────────────────────────────────
interface ColRef {
  __table: string;
  __column: string;
}

function isColRef(v: unknown): v is ColRef {
  return v !== null && typeof v === "object" && "__table" in v && "__column" in v;
}

// ─── Table factory ─────────────────────────────────────────────────
function makeTable(tableName: string, columns: string[]): Record<string, ColRef> & { __tableId: string } {
  const table: Record<string, unknown> = { __tableId: tableName };
  for (const col of columns) {
    table[col] = { __table: tableName, __column: col } as ColRef;
  }
  return table as Record<string, ColRef> & { __tableId: string };
}

// ─── Schema tables ─────────────────────────────────────────────────
export const users = makeTable("users", [
  "id", "email", "name", "passwordHash", "createdAt", "updatedAt",
]);
export const workspaces = makeTable("workspaces", [
  "id", "name", "tier", "stripeCustomerId", "stripeSubscriptionId",
  "monthlyLeadCount", "monthlyResetAt", "createdAt", "updatedAt",
]);
export const workspaceMembers = makeTable("workspace_members", [
  "id", "workspaceId", "userId", "role", "createdAt",
]);
export const workspaceApiKeys = makeTable("workspace_api_keys", [
  "id", "workspaceId", "prefix", "hash", "name", "lastUsedAt", "createdAt",
]);
export const leads = makeTable("leads", [
  "id", "workspaceId", "externalId", "email", "name", "company", "title",
  "phone", "country", "score", "tier", "customProps", "firstSeenAt",
  "lastSeenAt", "createdAt", "updatedAt",
]);
export const leadEvents = makeTable("lead_events", [
  "id", "leadId", "workspaceId", "event", "properties", "url", "createdAt",
]);
export const scoringRules = makeTable("scoring_rules", [
  "id", "workspaceId", "name", "description", "conditionType",
  "conditionConfig", "scoreModifier", "enabled", "createdAt", "updatedAt",
]);
export const alerts = makeTable("alerts", [
  "id", "workspaceId", "name", "enabled", "triggerType",
  "triggerConfig", "deliveryMethod", "deliveryConfig", "createdAt", "updatedAt",
]);
export const subscriptions = makeTable("subscriptions", [
  "id", "workspaceId", "stripeSubscriptionId", "stripePriceId", "status",
  "currentPeriodStart", "currentPeriodEnd", "cancelAtPeriodEnd", "createdAt", "updatedAt",
]);

// ─── In-memory data store ──────────────────────────────────────────
type Row = Record<string, unknown>;
type TableRef = { __tableId: string };

const store = new Map<string, Row[]>([
  ["users", []],
  ["workspaces", []],
  ["workspace_members", []],
  ["workspace_api_keys", []],
  ["leads", []],
  ["lead_events", []],
  ["scoring_rules", []],
  ["alerts", []],
  ["subscriptions", []],
]);

export function _resetStore() {
  for (const rows of store.values()) {
    rows.length = 0;
  }
}

export function _seed(table: TableRef, rows: Row[]) {
  const arr = store.get(table.__tableId);
  if (arr) arr.push(...rows);
}

// ─── Condition evaluation ──────────────────────────────────────────
interface Condition {
  type: "eq" | "and" | "gte" | "sql";
  left?: ColRef;
  right?: unknown;
  conditions?: Condition[];
  fn?: (row: Row) => boolean;
}

function evalCondition(row: Row, cond: Condition | undefined): boolean {
  if (!cond) return true;
  switch (cond.type) {
    case "eq":
      return row[cond.left!.__column] === cond.right;
    case "gte":
      return (row[cond.left!.__column] as number) >= (cond.right as number);
    case "and":
      return (cond.conditions ?? []).every((c) => evalCondition(row, c));
    case "sql":
      return cond.fn ? cond.fn(row) : true;
    default:
      return true;
  }
}

// ─── Drizzle ORM compat exports ────────────────────────────────────
export function relations() {
  return {};
}

// ─── Drizzle-like helpers ──────────────────────────────────────────
export function eq(left: unknown, right: unknown): Condition {
  return { type: "eq", left: left as ColRef, right };
}

export function and(...conditions: (Condition | undefined)[]): Condition {
  return { type: "and", conditions: conditions.filter(Boolean) as Condition[] };
}

export function gte(left: unknown, right: unknown): Condition {
  return { type: "gte", left: left as ColRef, right };
}

export function desc(_col: unknown) {
  return { dir: "desc", col: _col };
}

export function asc(_col: unknown) {
  return { dir: "asc", col: _col };
}

export function count() {
  return { __agg: "count" };
}

export function ilike(_col: unknown, _pattern: string) {
  return { type: "sql" as const, fn: () => true };
}

export function sql(strings: TemplateStringsArray, ..._values: unknown[]): Condition {
  return { type: "sql", fn: () => true };
}

// ─── Query Builder (fresh state per call chain) ────────────────────

function createSelectChain(tableName: string, selectFields: Record<string, unknown> | null) {
  let _where: Condition | undefined;
  let _limitN: number | undefined;
  let _offsetN: number | undefined;
  let _hasGroupBy = false;

  const chain = {
    where(cond: Condition | undefined) {
      _where = cond;
      return chain;
    },
    orderBy(_: unknown) {
      return chain;
    },
    limit(n: number) {
      _limitN = n;
      return chain;
    },
    offset(n: number) {
      _offsetN = n;
      return chain;
    },
    groupBy(_: unknown) {
      _hasGroupBy = true;
      return chain;
    },
    then(resolve: (v: unknown) => void, _reject?: (e: unknown) => void) {
      const rows = store.get(tableName) ?? [];
      let filtered = rows.filter((r) => evalCondition(r, _where));

      if (selectFields) {
        const totalField = selectFields.total;
        if (totalField && typeof totalField === "object" && "__agg" in totalField) {
          if (_hasGroupBy && selectFields.leadId) {
            const groups = new Map<string, number>();
            for (const row of filtered) {
              const key = row[isColRef(selectFields.leadId) ? selectFields.leadId.__column : "leadId"] as string;
              groups.set(key, (groups.get(key) ?? 0) + 1);
            }
            const result = Array.from(groups.entries()).map(([leadId, total]) => ({ leadId, total }));
            resolve(result);
            return { catch: () => {} };
          }
          resolve([{ total: filtered.length }]);
          return { catch: () => {} };
        }
      }

      if (_offsetN !== undefined) filtered = filtered.slice(_offsetN);
      if (_limitN !== undefined) filtered = filtered.slice(0, _limitN);

      if (selectFields) {
        const mapped = filtered.map((row) => {
          const result: Row = {};
          for (const [alias, colRef] of Object.entries(selectFields)) {
            if (isColRef(colRef)) {
              result[alias] = row[colRef.__column];
            } else {
              result[alias] = row[alias];
            }
          }
          return result;
        });
        resolve(mapped);
      } else {
        resolve(filtered.map((r) => ({ ...r })));
      }
      return { catch: () => {} };
    },
  };
  return chain;
}

function getTableName(table: unknown): string {
  if (typeof table === "object" && table !== null && "__tableId" in table) {
    return (table as TableRef).__tableId;
  }
  throw new Error(`Invalid table reference: ${String(table)}`);
}

const queryBuilder = {
  select(fields?: Record<string, unknown>) {
    const _fields = fields ?? null;
    return {
      from(table: unknown) {
        return createSelectChain(getTableName(table), _fields);
      },
    };
  },
  insert(table: unknown) {
    const tableName = getTableName(table);
    return {
      values(data: Row | Row[]) {
        const rows = Array.isArray(data) ? data : [data];
        const tableRows = store.get(tableName) ?? [];
        const now = new Date();

        const inserted = rows.map((row) => ({
          id: row.id ?? crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
          score: 0,
          tier: "cold",
          monthlyLeadCount: 0,
          monthlyResetAt: now,
          enabled: true,
          cancelAtPeriodEnd: false,
          firstSeenAt: now,
          lastSeenAt: now,
          ...row,
        }));

        tableRows.push(...inserted);
        store.set(tableName, tableRows);

        return {
          returning(fields?: Record<string, unknown>) {
            return {
              then(resolve: (v: unknown) => void) {
                if (fields) {
                  resolve(inserted.map((row) => {
                    const result: Row = {};
                    for (const key of Object.keys(fields)) {
                      const colRef = fields[key];
                      result[key] = isColRef(colRef) ? row[colRef.__column] : row[key];
                    }
                    return result;
                  }));
                } else {
                  resolve(inserted);
                }
                return { catch: () => {} };
              },
            };
          },
          then(resolve: (v: unknown) => void) {
            resolve(inserted);
            return { catch: () => {} };
          },
        };
      },
    };
  },
  update(table: unknown) {
    const tableName = getTableName(table);
    return {
      set(data: Row) {
        return {
          where(cond: Condition | undefined) {
            return {
              returning(fields?: Record<string, unknown>) {
                return {
                  then(resolve: (v: unknown) => void) {
                    const rows = store.get(tableName) ?? [];
                    const updated: Row[] = [];
                    for (const row of rows) {
                      if (evalCondition(row, cond)) {
                        Object.assign(row, data);
                        if (fields) {
                          const result: Row = {};
                          for (const key of Object.keys(fields)) {
                            const colRef = fields[key];
                            result[key] = isColRef(colRef) ? row[colRef.__column] : row[key];
                          }
                          updated.push(result);
                        } else {
                          updated.push({ ...row });
                        }
                      }
                    }
                    resolve(updated);
                    return { catch: () => {} };
                  },
                };
              },
              then(resolve: (v: unknown) => void) {
                const rows = store.get(tableName) ?? [];
                for (const row of rows) {
                  if (evalCondition(row, cond)) {
                    Object.assign(row, data);
                  }
                }
                resolve(undefined);
                return { catch: () => {} };
              },
            };
          },
        };
      },
    };
  },
  delete(table: unknown) {
    const tableName = getTableName(table);
    return {
      where(cond: Condition | undefined) {
        return {
          returning(fields?: Record<string, unknown>) {
            return {
              then(resolve: (v: unknown) => void) {
                const rows = store.get(tableName) ?? [];
                const deleted: Row[] = [];
                const remaining: Row[] = [];
                for (const row of rows) {
                  if (evalCondition(row, cond)) {
                    if (fields) {
                      const result: Row = {};
                      for (const key of Object.keys(fields)) {
                        const colRef = fields[key];
                        result[key] = isColRef(colRef) ? row[colRef.__column] : row[key];
                      }
                      deleted.push(result);
                    } else {
                      deleted.push({ ...row });
                    }
                  } else {
                    remaining.push(row);
                  }
                }
                store.set(tableName, remaining);
                resolve(deleted);
                return { catch: () => {} };
              },
            };
          },
          then(resolve: (v: unknown) => void) {
            const rows = store.get(tableName) ?? [];
            store.set(tableName, rows.filter((r) => !evalCondition(r, cond)));
            resolve(undefined);
            return { catch: () => {} };
          },
        };
      },
    };
  },
};

// ─── getDb export ──────────────────────────────────────────────────
export function getDb() {
  return queryBuilder;
}

export type Database = typeof queryBuilder;

// ─── Type exports ──────────────────────────────────────────────────
export type User = Row;
export type NewUser = Row;
export type Workspace = Row;
export type WorkspaceApiKey = Row;
export type Lead = Row;
export type NewLead = Row;
export type LeadEvent = Row;
export type ScoringRule = Row;
export type Alert = Row;
export type Subscription = Row;
