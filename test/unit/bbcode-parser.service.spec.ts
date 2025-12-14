import { BBCodeParserService } from "../../src/parser/services/bbcode-parser.service";
import { LexerService } from "../../src/parser/services/lexer.service";
import { ASTBuilderService } from "../../src/parser/services/ast-builder.service";
import { HTMLGeneratorService } from "../../src/parser/services/html-generator.service";
import { SanitizerService } from "../../src/parser/services/sanitizer.service";
import { TagRegistryService } from "../../src/parser/services/tag-registry.service";
import { TagRegistrarService } from "../../src/parser/services/tag-registrar.service";
import {
  ParserConfigService,
  ErrorStrategy,
  SanitizationLevel,
} from "../../src/config/parser-config.service";

function runTest(name: string, fn: () => void) {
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

class MockParserConfigService extends ParserConfigService {
  constructor() {
    super({} as any);
  }

  get maxNestingDepth(): number {
    return 10;
  }

  get errorStrategy(): ErrorStrategy {
    return ErrorStrategy.COLLECT_ERRORS;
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

runTest("should parse [b] tag correctly", () => {
  const result = service.parse("[b]Bold text[/b]");
  assertEqual(result.html, "<strong>Bold text</strong>");
  assertEqual(result.errors.length, 0);
});

runTest("should parse [i] tag correctly", () => {
  const result = service.parse("[i]Italic text[/i]");
  assertEqual(result.html, "<em>Italic text</em>");
  assertEqual(result.errors.length, 0);
});

runTest("should parse [u] tag correctly", () => {
  const result = service.parse("[u]Underlined text[/u]");
  assertEqual(result.html, "<u>Underlined text</u>");
  assertEqual(result.errors.length, 0);
});

runTest("should parse [s] tag correctly", () => {
  const result = service.parse("[s]Strikethrough text[/s]");
  assertEqual(result.html, "<del>Strikethrough text</del>");
  assertEqual(result.errors.length, 0);
});

runTest("should parse [url] tag with value attribute", () => {
  const result = service.parse("[url=https://example.com]Link text[/url]");
  assertEqual(result.html, '<a href="https://example.com">Link text</a>');
  assertEqual(result.errors.length, 0);
});

runTest("should parse [url] tag without value attribute", () => {
  const result = service.parse("[url]https://example.com[/url]");
  assertEqual(
    result.html,
    '<a href="https://example.com">https://example.com</a>'
  );
  assertEqual(result.errors.length, 0);
});

runTest("should parse [code] tag", () => {
  const result = service.parse("[code]const x = 1;[/code]");
  assertEqual(result.html, "<pre><code>const x = 1;</code></pre>");
  assertEqual(result.errors.length, 0);
});

runTest("should parse [quote] tag", () => {
  const result = service.parse("[quote]This is a quote[/quote]");
  assertEqual(result.html, "<blockquote>This is a quote</blockquote>");
  assertEqual(result.errors.length, 0);
});

runTest("should parse [color] tag with hex value", () => {
  const result = service.parse("[color=#FF0000]Red text[/color]");
  assertEqual(result.html, '<span style="color:#FF0000">Red text</span>');
  assertEqual(result.errors.length, 0);
});

runTest("should parse [color] tag with named color", () => {
  const result = service.parse("[color=blue]Blue text[/color]");
  assertEqual(result.html, '<span style="color:blue">Blue text</span>');
  assertEqual(result.errors.length, 0);
});

runTest("should parse [size] tag with pixel value", () => {
  const result = service.parse("[size=18]Large text[/size]");
  assertEqual(result.html, '<span style="font-size:18">Large text</span>');
  assertEqual(result.errors.length, 0);
});

runTest("should handle empty tags", () => {
  const result = service.parse("[b][/b]");
  assertEqual(result.html, "<strong></strong>");
  assertEqual(result.errors.length, 0);
});

// Uncomment to see a failing test
// runTest("This test intentionally fails", () => {
//   const result = service.parse("[b]Bold text[/b]");
//   assertEqual(result.html, "<wrong>Bold text</wrong>", "Expected wrong HTML");
// });
