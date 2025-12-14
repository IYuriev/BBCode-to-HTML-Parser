import { ASTBuilderService } from "../../src/parser/services/ast-builder.service";
import { LexerService } from "../../src/parser/services/lexer.service";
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

const mockConfigService = new MockParserConfigService();
const tagRegistry = new TagRegistryService();
const tagRegistrar = new TagRegistrarService(tagRegistry);
tagRegistrar.onModuleInit();

const astBuilder = new ASTBuilderService(tagRegistry, mockConfigService);
const lexer = new LexerService();

test("should build AST without errors for valid input", () => {
  const tokens = lexer.tokenize("[b]Bold text[/b]");

  const result = astBuilder.buildAST(tokens);
  assertEqual(result.ast.type, "root");
  assertEqual(result.ast.children.length, 1);
  assertEqual(result.errors.length, 0);
});

test("should detect errors in malformed input", () => {
  const tokens = lexer.tokenize("[b]Unclosed tag");

  const result = astBuilder.buildAST(tokens);
  assertEqual(result.errors.length, 1);
});

test("should handle nested structures", () => {
  const tokens = lexer.tokenize("[b][i]Nested[/i][/b]");

  const result = astBuilder.buildAST(tokens);
  assertEqual(result.ast.children.length, 1);
  assertEqual(result.errors.length, 0);
});

test("should handle mixed content", () => {
  const tokens = lexer.tokenize("Text [b]bold[/b] more text");

  const result = astBuilder.buildAST(tokens);
  assertEqual(result.ast.children.length, 3);
  assertEqual(result.errors.length, 0);
});

// Uncomment to see a failing test
// test("This test intentionally fails", () => {
//   const tokens = lexer.tokenize("[b]text[/b]");
//   const result = astBuilder.buildAST(tokens);
//   assertEqual(result.ast.children.length, 999, "Expected wrong number of children");
// });
