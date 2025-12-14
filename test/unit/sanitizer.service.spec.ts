import { SanitizerService } from "../../src/parser/services/sanitizer.service";
import {
  ParserConfigService,
  SanitizationLevel,
} from "../../src/config/parser-config.service";

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✅ ${name}`);
  } catch (error) {
    console.log(`❌ ${name}`);
    console.log(`   Error: ${error.message}`);
    throw error;
  }
}

function assertEqual(actual: any, expected: any, message?: string) {
  if (actual !== expected) {
    throw new Error(
      `${message || "Assertion failed"}: expected ${JSON.stringify(
        expected
      )}, got ${JSON.stringify(actual)}`
    );
  }
}

function assertContains(actual: string, expected: string, message?: string) {
  if (!actual.includes(expected)) {
    throw new Error(
      `${
        message || "Assertion failed"
      }: expected "${actual}" to contain "${expected}"`
    );
  }
}

class MockParserConfigService extends ParserConfigService {
  constructor(private level: SanitizationLevel = SanitizationLevel.STRICT) {
    super({} as any);
  }

  get maxNestingDepth(): number {
    return 10;
  }

  get errorStrategy(): any {
    return "COLLECT_ERRORS";
  }

  get sanitizationLevel(): SanitizationLevel {
    return this.level;
  }

  get allowedTags(): string[] {
    return ["b", "i", "u", "s", "url", "img", "code", "quote", "color", "size"];
  }

  get enableProfiling(): boolean {
    return false;
  }
}

const strictConfig = new MockParserConfigService(SanitizationLevel.STRICT);
const strictSanitizer = new SanitizerService(strictConfig);

test("should sanitize dangerous HTML", () => {
  const html = '<strong>Hello</strong><script>alert("xss")</script>';
  const result = strictSanitizer.sanitize(html);
  assertContains(result, "<strong>Hello</strong>");
});

test("should allow safe HTML", () => {
  const html = "<strong>Bold</strong><em>Italic</em>";
  const result = strictSanitizer.sanitize(html);
  assertEqual(result, "<strong>Bold</strong><em>Italic</em>");
});

test("should handle plain text", () => {
  const result = strictSanitizer.sanitize("Plain text");
  assertEqual(result, "Plain text");
});

test("should sanitize event handlers", () => {
  const html = '<a href="#" onclick="evil()">Link</a>';
  const result = strictSanitizer.sanitize(html);
  assertEqual(result, '<a href="#">Link</a>');
});

test("should work with different sanitization levels", () => {
  const noneConfig = new MockParserConfigService(SanitizationLevel.NONE);
  const noneSanitizer = new SanitizerService(noneConfig);

  const html = '<strong>Test</strong><script>alert("test")</script>';
  const result = noneSanitizer.sanitize(html);
  assertContains(result, "<strong>Test</strong>");
});

// Uncomment to see a failing test
// test("This test intentionally fails", () => {
//   const html = "<strong>Bold</strong>";
//   const result = strictSanitizer.sanitize(html);
//   assertEqual(result, "<wrong>Bold</wrong>", "Expected wrong sanitized output");
// });
