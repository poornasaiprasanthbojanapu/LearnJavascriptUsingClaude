/**
 * Phase 1 — Lesson 11 (TypeScript): Access Modifiers, Abstract Classes, Interfaces
 * Docs: https://www.typescriptlang.org/docs/handbook/2/classes.html
 *
 * Run: npx tsx src/05-classes/01-classes.ts
 */

// =============================================================================
// ACCESS MODIFIERS — TypeScript adds public/private/protected
// =============================================================================

class Server {
  public name: string; // accessible everywhere (default)
  protected host: string; // accessible in class + subclasses
  private readonly startedAt: Date; // accessible only inside this class, cannot change
  #port: number; // JS private field (also works in TypeScript)

  // Parameter properties shorthand — TypeScript only!
  // Declaring and assigning in one step:
  constructor(
    name: string,
    host: string,
    port: number,
    public readonly region: string = 'us-east-1' // public property, declared in params
  ) {
    this.name = name;
    this.host = host;
    this.#port = port;
    this.startedAt = new Date();
  }

  public getAddress(): string {
    return `${this.host}:${this.#port}`;
  }

  protected formatStatus(): string {
    return `${this.name} (${this.region})`;
  }
}

const s = new Server('api', 'api.example.com', 443);
console.log(s.name); // ✓ public
console.log(s.region); // ✓ public readonly
// console.log(s.host);           // ERROR: protected
// console.log(s.startedAt);      // ERROR: private
console.log(s.getAddress()); // ✓ public method

// =============================================================================
// ABSTRACT CLASSES — define structure that subclasses must implement
// =============================================================================

// Cannot be instantiated directly — must be extended.
abstract class BaseMonitor {
  constructor(
    protected name: string,
    protected intervalMs: number
  ) {}

  // Abstract method — subclass MUST implement it
  abstract check(): Promise<boolean>;

  // Concrete method — subclasses inherit this
  async start(): Promise<void> {
    console.log(`${this.name}: starting check every ${this.intervalMs}ms`);
    const ok = await this.check();
    console.log(`${this.name}: ${ok ? '✓' : '✗'}`);
  }
}

// Concrete subclass — must implement 'check'
class HttpMonitor extends BaseMonitor {
  constructor(
    name: string,
    private url: string,
    intervalMs = 30000
  ) {
    super(name, intervalMs);
  }

  async check(): Promise<boolean> {
    // In a real implementation: fetch(this.url)
    return true; // simulated
  }
}

class TcpMonitor extends BaseMonitor {
  constructor(
    name: string,
    private host: string,
    private port: number
  ) {
    super(name, 10000);
  }

  async check(): Promise<boolean> {
    // In a real implementation: net.createConnection(...)
    return this.port > 0; // simulated
  }
}

// const m = new BaseMonitor(); // ERROR: cannot instantiate abstract class
const http = new HttpMonitor('API Health', 'https://api.example.com/health');
const tcp = new TcpMonitor('DB Port', 'db.internal', 5432);

await http.start();
await tcp.start();

// =============================================================================
// INTERFACES vs CLASSES in TypeScript
// =============================================================================

// INTERFACE — pure structure, no implementation, no runtime artifact
interface Serializable {
  serialize(): string;
  deserialize(data: string): void;
}

interface Loggable {
  log(message: string): void;
}

// CLASS can IMPLEMENT multiple interfaces:
class Config implements Serializable, Loggable {
  private data: Record<string, unknown> = {};

  serialize(): string {
    return JSON.stringify(this.data);
  }

  deserialize(raw: string): void {
    this.data = JSON.parse(raw) as Record<string, unknown>;
  }

  log(message: string): void {
    console.log(`[Config] ${message}`);
  }

  set(key: string, value: unknown): this {
    this.data[key] = value;
    return this; // enables method chaining
  }
}

const cfg = new Config();
cfg.set('host', 'localhost').set('port', 8080); // method chaining
cfg.log('Config initialized');
const serialized = cfg.serialize();
console.log('Serialized:', serialized);

// Interface as a contract for function parameters:
function processLoggable(item: Loggable, message: string): void {
  item.log(message);
}
processLoggable(cfg, 'Processing started');

// =============================================================================
// READONLY and STRICT CLASS PROPERTIES
// =============================================================================

class ImmutableConfig {
  readonly host: string;
  readonly port: number;

  constructor(host: string, port: number) {
    this.host = host;
    this.port = port;
  }
}

const immutable = new ImmutableConfig('prod.example.com', 443);
// immutable.host = 'staging'; // ERROR: Cannot assign to 'host' because it is a read-only property

// =============================================================================
// GENERIC CLASSES
// =============================================================================

class Repository<T extends { id: number }> {
  private items: T[] = [];

  add(item: T): void {
    this.items.push(item);
  }

  findById(id: number): T | undefined {
    return this.items.find((item) => item.id === id);
  }

  getAll(): T[] {
    return [...this.items]; // return copy to prevent external mutation
  }
}

interface Deployment {
  id: number;
  service: string;
  version: string;
}

const deployments = new Repository<Deployment>();
deployments.add({ id: 1, service: 'api', version: '2.0.0' });
deployments.add({ id: 2, service: 'worker', version: '1.5.0' });

const found = deployments.findById(1);
console.log('Found:', found?.service); // TypeScript knows: Deployment | undefined
