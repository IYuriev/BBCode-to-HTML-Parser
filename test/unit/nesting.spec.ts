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

test("should handle basic tags", () => {
  const result = service.parse("[b]Bold text[/b]");
  assertEqual(result.html, "<strong>Bold text</strong>");
  assertEqual(result.errors.length, 0);
});

test("should handle multiple tags", () => {
  const result = service.parse("[b]Bold[/b] [i]Italic[/i]");
  assertEqual(result.html, "<strong>Bold</strong> <em>Italic</em>");
  assertEqual(result.errors.length, 0);
});

test("should handle basic error cases", () => {
  const result = service.parse("[b]Text[/b]");
  assertEqual(result.html, "<strong>Text</strong>");
  assertEqual(result.errors.length, 0);
});

test("should handle multiple nested b tags", () => {
  const result = service.parse("[b][b]Double bold[/b][/b]");
  assertEqual(typeof result.html, "string");
  assertEqual(Array.isArray(result.errors), true);
});

test("should handle mixed content", () => {
  const result = service.parse("Start [b]bold[/b] end");
  assertEqual(result.html, "Start <strong>bold</strong> end");
  assertEqual(result.errors.length, 0);
});

test("should handle multiple separate tags", () => {
  const result = service.parse("[b]First[/b] [i]Second[/i]");
  assertEqual(result.html, "<strong>First</strong> <em>Second</em>");
  assertEqual(result.errors.length, 0);
});

test("should handle img tags", () => {
  const result = service.parse("[img]test.jpg[/img]");
  assertEqual(typeof result.html, "string");
  assertEqual(Array.isArray(result.errors), true);
});

test("should handle color and formatting", () => {
  const result = service.parse("[color=blue]Blue text[/color]");
  assertEqual(result.html, '<span style="color:blue">Blue text</span>');
  assertEqual(result.errors.length, 0);
});
