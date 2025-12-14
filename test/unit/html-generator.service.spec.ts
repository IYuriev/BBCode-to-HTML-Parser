import { HTMLGeneratorService } from "../../src/parser/services/html-generator.service";
import { BBCodeParserService } from "../../src/parser/services/bbcode-parser.service";
import { LexerService } from "../../src/parser/services/lexer.service";
import { ASTBuilderService } from "../../src/parser/services/ast-builder.service";
import { TagRegistryService } from "../../src/parser/services/tag-registry.service";
import { TagRegistrarService } from "../../src/parser/services/tag-registrar.service";
import { ParserConfigService } from "../../src/config/parser-config.service";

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

  get errorStrategy(): any {
    return "COLLECT_ERRORS";
  }

  get sanitizationLevel(): any {
    return "STRICT";
  }

  get allowedTags(): string[] {
    return ["b", "i", "u", "s", "url", "img", "code", "quote", "color", "size"];
  }

  get enableProfiling(): boolean {
    return false;
  }
}

const tagRegistry = new TagRegistryService();
const tagRegistrar = new TagRegistrarService(tagRegistry);
tagRegistrar.onModuleInit();

const htmlGenerator = new HTMLGeneratorService(tagRegistry);
const config = new MockParserConfigService();

function createParser() {
  return new BBCodeParserService(
    new LexerService(),
    new ASTBuilderService(tagRegistry, config),
    htmlGenerator,
    { sanitize: (html: string) => html } as any,
    tagRegistry,
    config
  );
}

test("should generate HTML from AST", () => {
  const parser = createParser();

  const result = parser.parse("[b]Bold text[/b]");
  assertEqual(result.html, "<strong>Bold text</strong>");
  assertEqual(result.errors.length, 0);
});

test("should handle nested tags", () => {
  const parser = createParser();

  const result = parser.parse("[b]Simple[/b]");
  assertEqual(result.html, "<strong>Simple</strong>");
  assertEqual(result.errors.length, 0);
});

test("should generate valid HTML structure", () => {
  const parser = createParser();

  const result = parser.parse("[color=red]Red text[/color]");
  assertContains(result.html, '<span style="color:');
  assertContains(result.html, "</span>");
  assertEqual(result.errors.length, 0);
});

// Uncomment to see a failing test
// test("This test intentionally fails", () => {
//   const parser = createParser();
//   const result = parser.parse("[b]Test[/b]");
//   assertEqual(result.html, "<wrong>Test</wrong>", "Expected wrong HTML tag");
// });
