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

function assertEqual(actual: any, expected: any, message?: string) {
  if (actual !== expected) {
    throw new Error(
      `${message || "Assertion failed"}: expected ${expected}, got ${actual}`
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

const configService = new MockParserConfigService();
const tagRegistry = new TagRegistryService();
const tagRegistrar = new TagRegistrarService(tagRegistry);
tagRegistrar.onModuleInit();

const lexer = new LexerService();
const astBuilder = new ASTBuilderService(tagRegistry, configService);
const htmlGenerator = new HTMLGeneratorService(tagRegistry);
const sanitizer = new SanitizerService(configService);

const parserService = new BBCodeParserService(
  lexer,
  astBuilder,
  htmlGenerator,
  sanitizer,
  tagRegistry,
  configService
);

test("should integrate lexer and AST builder correctly", () => {
  const input = "[b]Bold text[/b]";
  const result = parserService.parse(input);

  assertEqual(result.html, "<strong>Bold text</strong>");
  assertEqual(result.errors.length, 0);
  assertEqual(result.warnings.length, 0);
});

test("should integrate all services for complex BBCode", () => {
  const complexBBCode = `[b]Bold text[/b] and [i]italic[/i] with [url=https://example.com]link[/url]`;
  const result = parserService.parse(complexBBCode);

  assertContains(result.html, "<strong>Bold text</strong>");
  assertContains(result.html, "<em>italic</em>");
  assertContains(result.html, '<a href="https://example.com">link</a>');
  assertEqual(result.errors.length, 0);
});

test("should integrate lexer, AST builder, and HTML generator for simple tags", () => {
  const input = "[b]Simple[/b]";
  const result = parserService.parse(input);

  assertEqual(result.html, "<strong>Simple</strong>");
  assertEqual(result.errors.length, 0);
});

test("should integrate sanitizer with HTML generator", () => {
  const input = '[b]Safe[/b] <script>alert("xss")</script>';
  const result = parserService.parse(input);

  assertContains(result.html, "<strong>Safe</strong>");
  assertEqual(result.errors.length, 0);
});

test("should integrate tag registry with all services", () => {
  const input = "[code]function test() { return true; }[/code]";
  const result = parserService.parse(input);

  assertContains(result.html, "<pre><code>");
  assertContains(result.html, "</code></pre>");
  assertEqual(result.errors.length, 0);
});

test("should integrate configuration service with all components", () => {
  const input = "[color=red]Test[/color]";
  const result = parserService.parse(input);

  assertContains(result.html, '<span style="color:red">');
  assertEqual(result.errors.length, 0);
});

test("should handle error propagation through all services", () => {
  const input = "[b]Unclosed tag";
  const result = parserService.parse(input);

  assertEqual(result.errors.length, 1);
});

test("should integrate all services for large input", () => {
  const largeInput = "[b]Large[/b] ".repeat(100);
  const result = parserService.parse(largeInput);

  assertContains(result.html, "<strong>Large</strong>");
  assertEqual(result.errors.length, 0);
});

test("should test service dependencies are properly injected", () => {
  const testInput = "[b]Test[/b] [color=blue]Blue[/color]";
  const result = parserService.parse(testInput);

  assertContains(result.html, "<strong>Test</strong>");
  assertContains(result.html, '<span style="color:blue">Blue</span>');
  assertEqual(result.errors.length, 0);
});

// Uncomment to see a failing test
// test("This test intentionally fails", () => {
//   const input = "[b]Bold text[/b]";
//   const result = parserService.parse(input);
//   assertEqual(result.html, "<wrong>Bold text</wrong>", "Expected wrong HTML");
// });
