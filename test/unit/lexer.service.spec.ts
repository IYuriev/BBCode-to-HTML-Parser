import { LexerService } from "../../src/parser/services/lexer.service";
import { TokenType } from "../../src/parser/interfaces/token.interface";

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

const lexer = new LexerService();

test("should tokenize plain text", () => {
  const tokens = lexer.tokenize("Hello world");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.TEXT);
  assertEqual(tokens[0].value, "Hello world");
});

test("should tokenize simple opening tag", () => {
  const tokens = lexer.tokenize("[b]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "b");
  assertEqual(Object.keys(tokens[0].attributes).length, 0);
});

test("should tokenize simple closing tag", () => {
  const tokens = lexer.tokenize("[/b]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.CLOSING_TAG);
  assertEqual(tokens[0].value, "b");
});

test("should tokenize tag with attributes", () => {
  const tokens = lexer.tokenize("[color=red]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "color");
  assertEqual(tokens[0].attributes.value, "red");
});

test("should tokenize tag with single attribute", () => {
  const tokens = lexer.tokenize("[img width=200]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "img width");
  assertEqual(tokens[0].attributes.value, "200");
});

test("should tokenize mixed content", () => {
  const tokens = lexer.tokenize("Hello [b]world[/b]!");
  assertEqual(tokens.length > 3, true);
  assertEqual(tokens[0].type, TokenType.TEXT);
  assertEqual(tokens[0].value, "Hello ");
  assertEqual(
    tokens.some((t) => t.type === TokenType.OPENING_TAG && t.value === "b"),
    true
  );
  assertEqual(
    tokens.some((t) => t.type === TokenType.CLOSING_TAG && t.value === "b"),
    true
  );
});

test("should handle nested tags", () => {
  const tokens = lexer.tokenize("[b][i]nested[/i][/b]");
  assertEqual(tokens.length, 5);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "b");
  assertEqual(tokens[1].type, TokenType.OPENING_TAG);
  assertEqual(tokens[1].value, "i");
  assertEqual(tokens[2].type, TokenType.TEXT);
  assertEqual(tokens[2].value, "nested");
  assertEqual(tokens[3].type, TokenType.CLOSING_TAG);
  assertEqual(tokens[3].value, "i");
  assertEqual(tokens[4].type, TokenType.CLOSING_TAG);
  assertEqual(tokens[4].value, "b");
});

test("should handle URL tag with equals in value", () => {
  const tokens = lexer.tokenize(
    "[url=https://example.com/path?param=value]Link[/url]"
  );
  assertEqual(tokens.length, 3);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "url");
  assertEqual(
    tokens[0].attributes.value,
    "https://example.com/path?param=value"
  );
  assertEqual(tokens[1].type, TokenType.TEXT);
  assertEqual(tokens[1].value, "Link");
  assertEqual(tokens[2].type, TokenType.CLOSING_TAG);
  assertEqual(tokens[2].value, "url");
});

test("should handle tag with equals sign", () => {
  const tokens = lexer.tokenize("[color=red]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "color");
  assertEqual(tokens[0].attributes.value, "red");
});

test("should handle self-closing tags", () => {
  const tokens = lexer.tokenize("[img=test.jpg/]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.SELF_CLOSING_TAG);
  assertEqual(tokens[0].value, "img");
  assertEqual(tokens[0].attributes.value, "test.jpg");
});

test("should handle text with brackets", () => {
  const tokens = lexer.tokenize("Text with [brackets]");
  assertEqual(tokens.length >= 1, true);
  assertEqual(tokens[0].type, TokenType.TEXT);
  assertEqual(tokens[0].value.startsWith("Text with "), true);
});

test("should handle tag with equals in attribute value", () => {
  const tokens = lexer.tokenize("[url=https://example.com/path?param=value]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, TokenType.OPENING_TAG);
  assertEqual(tokens[0].value, "url");
  assertEqual(
    tokens[0].attributes.value,
    "https://example.com/path?param=value"
  );
});

// Uncomment to see a failing test
// test("This test intentionally fails", () => {
//   const tokens = lexer.tokenize("[b]text[/b]");
//   assertEqual(tokens.length, 999, "Expected wrong number of tokens");
// });
