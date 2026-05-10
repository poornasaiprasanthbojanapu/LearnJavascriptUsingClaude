/**
 * Phase 1 — TypeScript Advanced Types
 * Docs: https://www.typescriptlang.org/docs/handbook/2/types-from-types.html
 *
 * Run: npx tsx src/06-advanced/07-ts-advanced-types.ts
 */

// =============================================================================
// GENERIC CONSTRAINTS
// =============================================================================

console.log('=== 1. Generic Constraints ===');

// T extends Constraint — T must satisfy this shape
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const config = { host: 'localhost', port: 8080, ssl: true };
const host = getProperty(config, 'host'); // TypeScript infers: string
const port = getProperty(config, 'port'); // TypeScript infers: number
// getProperty(config, 'unknown'); // ERROR: 'unknown' is not a key of config

console.log(host, port);

// Constrain to objects with a specific shape:
function merge<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b };
}

const merged = merge({ name: 'api' }, { port: 8080 });
console.log(merged.name, merged.port);

// =============================================================================
// CONDITIONAL TYPES
// =============================================================================

console.log('\n=== 2. Conditional Types ===');

// T extends U ? TrueType : FalseType
type IsString<T> = T extends string ? true : false;
type IsArray<T> = T extends unknown[] ? true : false;

type A = IsString<string>; // true
type B = IsString<number>; // false
type C = IsArray<string[]>; // true
type D = IsArray<string>; // false

// Practical: extract element type from array
type ElementType<T> = T extends (infer E)[] ? E : never;
type PortType = ElementType<number[]>; // number
type ServiceType = ElementType<string[]>; // string
type NeverType = ElementType<string>; // never (not an array)

// NonNullable — exclude null and undefined:
type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>; // string

// =============================================================================
// THE 'infer' KEYWORD — extract types from other types
// =============================================================================

console.log('\n=== 3. infer Keyword ===');

// Extract Promise's wrapped type:
type Awaited2<T> = T extends Promise<infer R> ? R : T;
type StringResult = Awaited2<Promise<string>>; // string
type NumberResult = Awaited2<number>; // number (not a Promise, returns as-is)

// Extract function return type (similar to built-in ReturnType<T>):
type MyReturnType<T> = T extends (...args: never[]) => infer R ? R : never;

async function fetchUser(): Promise<{ id: number; name: string }> {
  return { id: 1, name: 'Alice' };
}

type FetchUserReturn = MyReturnType<typeof fetchUser>; // Promise<{id,name}>
type ResolvedReturn = Awaited<MyReturnType<typeof fetchUser>>; // {id, name}

// =============================================================================
// MAPPED TYPES — transform every property in a type
// =============================================================================

console.log('\n=== 4. Mapped Types ===');

interface Config {
  host: string;
  port: number;
  ssl: boolean;
}

// Make all properties optional (same as built-in Partial<T>):
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// Make all properties readonly (same as built-in Readonly<T>):
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

// Make all properties nullable:
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

// Make all string properties lowercase keys:
type LowercaseKeys<T> = {
  [K in keyof T as K extends string ? Lowercase<K> : K]: T[K];
};

interface UPPERCASE_CONFIG {
  HOST: string;
  PORT: number;
}
type LowercaseConfig = LowercaseKeys<UPPERCASE_CONFIG>;
// { host: string; port: number }

// Filter properties by value type:
type StringOnly<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];
};
type StringConfig = StringOnly<Config>; // { host: string } — only string fields

// =============================================================================
// TEMPLATE LITERAL TYPES
// =============================================================================

console.log('\n=== 5. Template Literal Types ===');

type EventName = 'click' | 'focus' | 'blur';
type HandlerName = `on${Capitalize<EventName>}`; // 'onClick' | 'onFocus' | 'onBlur'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
type ApiRoute = `/api/${string}`;
type RouteHandler = `${HttpMethod} ${ApiRoute}`;

// Combine with mapped types to build event handler interfaces:
type EventHandlers<Events extends string> = {
  [E in Events as `on${Capitalize<E>}`]?: (event: Event) => void;
};

type ButtonHandlers = EventHandlers<'click' | 'focus' | 'blur'>;
// { onClick?: ..., onFocus?: ..., onBlur?: ... }

// =============================================================================
// DISCRIMINATED UNIONS — revisited with advanced patterns
// =============================================================================

console.log('\n=== 6. Discriminated Unions ===');

type DeploymentStatus =
  | { phase: 'pending'; queuePosition: number }
  | { phase: 'running'; startedAt: Date; progress: number }
  | { phase: 'success'; completedAt: Date; duration: number }
  | { phase: 'failed'; error: string; exitCode: number };

function formatStatus(status: DeploymentStatus): string {
  switch (status.phase) {
    case 'pending':
      return `Queued at position ${status.queuePosition}`;
    case 'running':
      return `Running: ${status.progress}% complete`;
    case 'success':
      return `Succeeded in ${status.duration}ms`;
    case 'failed':
      return `Failed (exit ${status.exitCode}): ${status.error}`;
  }
}

const statuses: DeploymentStatus[] = [
  { phase: 'pending', queuePosition: 3 },
  { phase: 'running', startedAt: new Date(), progress: 65 },
  { phase: 'success', completedAt: new Date(), duration: 45000 },
  { phase: 'failed', error: 'OOMKilled', exitCode: 137 },
];

statuses.forEach((s) => console.log(formatStatus(s)));

// =============================================================================
// DECLARATION MERGING — extend existing types
// =============================================================================

// Merge into an existing interface (same name, TypeScript merges):
interface ProcessEnv {
  NODE_ENV?: 'development' | 'staging' | 'production';
  PORT?: string;
  DATABASE_URL?: string;
}

// Module augmentation — extend a 3rd-party module's types:
// declare module 'express' {
//   interface Request {
//     user?: { id: string; roles: string[] };  // add custom field to Request
//   }
// }
