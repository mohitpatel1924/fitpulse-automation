import "server-only";
import { connect } from "./client";
const cache = globalThis as typeof globalThis & {
  fitpulse?: ReturnType<typeof connect>;
};
export function db() {
  return (cache.fitpulse ??= connect());
}
