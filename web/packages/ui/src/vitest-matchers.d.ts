// The jsdom tests use jest-dom's matchers and the story runner uses Vitest browser mode's,
// and one tsconfig holds both. Each extends Vitest's Assertion with its own toHaveTextContent:
// jest-dom 8 takes a string or a RegExp, Vitest's a string or a number. When two bases differ
// TypeScript keeps one, the browser one, so `not.toHaveTextContent(/.../)` in a jsdom test did
// not type-check. This declares the method once, taking what either accepts.
import 'vitest';

declare module 'vitest' {
  // Declarations of one interface must name the same type parameters, used or not.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Assertion<R, T> {
    toHaveTextContent(text?: string | number | RegExp, options?: { normalizeWhitespace: boolean }): R;
  }
}
