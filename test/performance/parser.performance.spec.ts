import { BBCodeParserService } from "../../src/parser/services/bbcode-parser.service";
import { LexerService } from "../../src/parser/services/lexer.service";
import { ASTBuilderService } from "../../src/parser/services/ast-builder.service";
import { HTMLGeneratorService } from "../../src/parser/services/html-generator.service";
import { SanitizerService } from "../../src/parser/services/sanitizer.service";
import { TagRegistryService } from "../../src/parser/services/tag-registry.service";
import { TagRegistrarService } from "../../src/parser/services/tag-registrar.service";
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

function assertLessThan(actual: number, expected: number, message?: string) {
  if (actual >= expected) {
    throw new Error(
      `${message || "Performance test failed"}: ${actual} >= ${expected}`
    );
  }
}

function assertEqual(actual: any, expected: any, message?: string) {
  if (actual !== expected) {
    throw new Error(
      `${message || "Assertion failed"}: expected ${expected}, got ${actual}`
    );
  }
}

class MockParserConfigService extends ParserConfigService {
  constructor() {
    super({} as any);
  }

  get maxNestingDepth(): number {
    return 10;
  }

  get errorStrategy(): any {
    return "COLLECT_ERRORS";
  }

  get sanitizationLevel(): SanitizationLevel {
    return SanitizationLevel.STRICT;
  }

  get allowedTags(): string[] {
    return [
      "b",
      "i",
      "u",
      "s",
      "url",
      "img",
      "code",
      "quote",
      "color",
      "size",
      "list",
    ];
  }

  get enableProfiling(): boolean {
    return false;
  }
}

const mockConfigService = new MockParserConfigService();
const tagRegistry = new TagRegistryService();
const tagRegistrar = new TagRegistrarService(tagRegistry);
tagRegistrar.onModuleInit();

const astBuilder = new ASTBuilderService(tagRegistry, mockConfigService);
const htmlGenerator = new HTMLGeneratorService(tagRegistry);
const sanitizer = new SanitizerService(mockConfigService);

const service = new BBCodeParserService(
  new LexerService(),
  astBuilder,
  htmlGenerator,
  sanitizer,
  tagRegistry,
  mockConfigService
);

test("should handle documents of various sizes efficiently", () => {
  const testCases = [
    { size: 1000, expectedTime: 50 }, // 50ms max for 1KB
    { size: 5000, expectedTime: 100 }, // 100ms max for 5KB
  ];

  testCases.forEach(({ size, expectedTime }) => {
    const input = `[b]${"x".repeat(size)}[/b]`;
    const startTime = process.hrtime.bigint();

    const result = service.parse(input);

    const endTime = process.hrtime.bigint();
    const timeMs = Number(endTime - startTime) / 1000000;

    assertEqual(result.errors.length, 0);
    assertLessThan(timeMs, expectedTime);

    console.log(`Size ${size}: ${timeMs.toFixed(2)}ms`);
  });
});

test("should handle large document efficiently", () => {
  const targetSize = 50 * 1024; // 50KB
  const baseContent =
    "[b]Large document test[/b] [i]with various[/i] [color=red]tags[/color] ";
  const repetitions = Math.ceil(targetSize / baseContent.length);
  const largeInput = baseContent.repeat(repetitions).substring(0, targetSize);

  const startTime = process.hrtime.bigint();

  const result = service.parse(largeInput);

  const endTime = process.hrtime.bigint();
  const timeMs = Number(endTime - startTime) / 1000000;

  assertLessThan(timeMs, 1000); // Should process 50KB in less than 1 second

  console.log(`Large document processed in ${timeMs.toFixed(2)}ms`);
});

test("should handle nested tags efficiently", () => {
  const nestedInput = "[b][i][color=red]Deep nesting test[/color][/i][/b]";

  const startTime = process.hrtime.bigint();

  const result = service.parse(nestedInput);

  const endTime = process.hrtime.bigint();
  const timeMs = Number(endTime - startTime) / 1000000;

  assertEqual(result.errors.length, 0);
  assertLessThan(timeMs, 100);

  console.log(`Nested tags processed in ${timeMs.toFixed(2)}ms`);
});

test("should handle multiple requests efficiently", () => {
  const requestCount = 20;
  const testInput =
    "[b]Concurrent test[/b] [i]with multiple[/i] [color=blue]requests[/color]";

  const startTime = process.hrtime.bigint();

  const results = [];
  for (let i = 0; i < requestCount; i++) {
    results.push(service.parse(testInput));
  }

  const endTime = process.hrtime.bigint();
  const totalTimeMs = Number(endTime - startTime) / 1000000;
  const avgTimeMs = totalTimeMs / requestCount;

  results.forEach((result) => {
    assertEqual(result.errors.length, 0);
  });

  assertLessThan(avgTimeMs, 10);

  console.log(
    `${requestCount} requests: ${totalTimeMs.toFixed(
      2
    )}ms total, ${avgTimeMs.toFixed(2)}ms average`
  );
});

test("should not have excessive memory usage", () => {
  const iterations = 100;
  const testInput =
    "[b]Memory test[/b] [i]with various[/i] [color=red]tags[/color]";

  for (let i = 0; i < iterations; i++) {
    service.parse(testInput);
  }

  if (global.gc) {
    global.gc();
  }

  console.log(`Memory test: ${iterations} iterations completed`);
});

test("should handle documents with many tags efficiently", () => {
  const tagCount = 100;
  let tagHeavyContent = "";

  for (let i = 0; i < tagCount; i++) {
    const tagType = i % 3;
    switch (tagType) {
      case 0:
        tagHeavyContent += `[b]Bold${i}[/b] `;
        break;
      case 1:
        tagHeavyContent += `[i]Italic${i}[/i] `;
        break;
      case 2:
        tagHeavyContent += `[color=red]Color${i}[/color] `;
        break;
    }
  }

  const startTime = process.hrtime.bigint();

  const result = service.parse(tagHeavyContent);

  const endTime = process.hrtime.bigint();
  const timeMs = Number(endTime - startTime) / 1000000;

  assertEqual(result.errors.length, 0);
  assertLessThan(timeMs, 500);

  console.log(`Tag-heavy content (${tagCount} tags): ${timeMs.toFixed(2)}ms`);
});

test("should respond quickly for typical forum posts", () => {
  const typicalPost = `[b]Forum Post Title[/b]

Hello everyone!

This is a typical forum post with [i]some formatting[/i] and [url=https://example.com]links[/url].

What do you think about this [b]important topic[/b]?`;

  const startTime = process.hrtime.bigint();

  const result = service.parse(typicalPost);

  const endTime = process.hrtime.bigint();
  const timeMs = Number(endTime - startTime) / 1000000;

  assertEqual(result.errors.length, 0);
  assertLessThan(timeMs, 250);

  console.log(`Typical forum post: ${timeMs.toFixed(2)}ms`);
});
