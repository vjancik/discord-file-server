import { afterEach } from "bun:test";
import { GlobalRegistrator } from "@happy-dom/global-registrator";

// Server/bot tests do real HTTP through Bun's networking stack. happy-dom
// swaps in its own fetch + AbortController, whose signals Bun's node:http
// rejects ("signal is not of type AbortSignal"), so keep the native ones.
const NATIVE_NETWORK_GLOBALS = [
  "fetch",
  "Request",
  "Response",
  "Headers",
  "AbortController",
  "AbortSignal",
] as const;
const native = Object.fromEntries(
  NATIVE_NETWORK_GLOBALS.map((k) => [k, globalThis[k]]),
);

// DOM globals for component tests.
GlobalRegistrator.register();
Object.assign(globalThis, native);

// react-dom's act() warning gate — Testing Library drives act internally.
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const { cleanup } = await import("@testing-library/react");
afterEach(cleanup);
