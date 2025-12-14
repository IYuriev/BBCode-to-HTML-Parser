import { TagRegistry, SimpleLexer, SimpleParser } from "../../src/cli-parser";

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

function assertContains(actual: string, expected: string, message?: string) {
  if (!actual.includes(expected)) {
    throw new Error(
      `${
        message || "Assertion failed"
      }: expected "${actual}" to contain "${expected}"`
    );
  }
}

function assertTrue(condition: boolean, message?: string) {
  if (!condition) {
    throw new Error(`${message || "Assertion failed"}: expected true`);
  }
}

runTest("TagRegistry: should register a tag handler", () => {
  const registry = new TagRegistry();
  const handler = { toHTML: (node) => "<strong>test</strong>" };

  registry.registerTag({ name: "test", handler });

  assertTrue(registry.isTagRegistered("test"));
  assertEqual(registry.getHandler("test"), handler);
});

runTest("TagRegistry: should return undefined for unregistered tags", () => {
  const registry = new TagRegistry();

  assertEqual(registry.getHandler("unknown"), undefined);
  assertEqual(registry.isTagRegistered("unknown"), false);
});

runTest("TagRegistry: should handle multiple tag registrations", () => {
  const registry = new TagRegistry();
  const handler1 = { toHTML: () => "<b>" };
  const handler2 = { toHTML: () => "<i>" };

  registry.registerTag({ name: "b", handler: handler1 });
  registry.registerTag({ name: "i", handler: handler2 });

  assertTrue(registry.isTagRegistered("b"));
  assertTrue(registry.isTagRegistered("i"));
  assertEqual(registry.getHandler("b"), handler1);
  assertEqual(registry.getHandler("i"), handler2);
});

const lexer = new SimpleLexer();

runTest("SimpleLexer: should tokenize plain text", () => {
  const tokens = lexer.tokenize("Hello world");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, "TEXT");
  assertEqual(tokens[0].value, "Hello world");
});

runTest("SimpleLexer: should tokenize opening tag", () => {
  const tokens = lexer.tokenize("[b]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, "OPENING_TAG");
  assertEqual(tokens[0].value, "b");
  assertEqual(tokens[0].raw, "[b]");
});

runTest("SimpleLexer: should tokenize closing tag", () => {
  const tokens = lexer.tokenize("[/b]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, "CLOSING_TAG");
  assertEqual(tokens[0].value, "b");
  assertEqual(tokens[0].raw, "[/b]");
});

runTest("SimpleLexer: should tokenize tag with attribute", () => {
  const tokens = lexer.tokenize("[color=red]");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, "OPENING_TAG");
  assertEqual(tokens[0].value, "color");
  assertEqual(tokens[0].attributes.value, "red");
});

runTest("SimpleLexer: should tokenize tag with quoted attribute", () => {
  const tokens = lexer.tokenize('[url="https://example.com"]');
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, "OPENING_TAG");
  assertEqual(tokens[0].value, "url");
  assertEqual(tokens[0].attributes.value, "https://example.com");
});

runTest("SimpleLexer: should tokenize complete BBCode structure", () => {
  const tokens = lexer.tokenize("[b]Bold text[/b]");
  assertEqual(tokens.length, 3);
  assertEqual(tokens[0].type, "OPENING_TAG");
  assertEqual(tokens[0].value, "b");
  assertEqual(tokens[1].type, "TEXT");
  assertEqual(tokens[1].value, "Bold text");
  assertEqual(tokens[2].type, "CLOSING_TAG");
  assertEqual(tokens[2].value, "b");
});

runTest("SimpleLexer: should handle nested tags", () => {
  const tokens = lexer.tokenize("[b][i]nested[/i][/b]");
  assertEqual(tokens.length, 5);
  assertEqual(tokens[0].value, "b");
  assertEqual(tokens[1].value, "i");
  assertEqual(tokens[2].value, "nested");
  assertEqual(tokens[3].value, "i");
  assertEqual(tokens[4].value, "b");
});

runTest("SimpleLexer: should handle URL with parameters", () => {
  const tokens = lexer.tokenize("[url=https://example.com?foo=bar]Link[/url]");
  assertEqual(tokens[0].type, "OPENING_TAG");
  assertEqual(tokens[0].attributes.value, "https://example.com?foo=bar");
});

runTest("SimpleLexer: should handle mixed content", () => {
  const tokens = lexer.tokenize("Text [b]bold[/b] more text");
  assertTrue(tokens.length >= 3);
  assertEqual(tokens[0].type, "TEXT");
  assertContains(tokens[0].value, "Text");
});

runTest("SimpleLexer: should handle incomplete tags as text", () => {
  const tokens = lexer.tokenize("[incomplete");
  assertEqual(tokens.length, 1);
  assertEqual(tokens[0].type, "TEXT");
});

runTest("SimpleLexer: should handle empty input", () => {
  const tokens = lexer.tokenize("");
  assertEqual(tokens.length, 0);
});

runTest("SimpleLexer: should lowercase tag names", () => {
  const tokens = lexer.tokenize("[B]text[/B]");
  assertEqual(tokens[0].value, "b");
  assertEqual(tokens[2].value, "b");
});

runTest("SimpleLexer: should handle tag with multiple spaces", () => {
  const tokens = lexer.tokenize("[img width=100 height=200]");
  assertEqual(tokens[0].type, "OPENING_TAG");
  assertTrue(tokens[0].value.includes("img"));
});

const parser = new SimpleParser();

runTest("SimpleParser: should parse [b] tag", () => {
  const result = parser.parse("[b]Bold text[/b]");
  assertEqual(result.html, "<strong>Bold text</strong>");
  assertEqual(result.tokens, 3);
});

runTest("SimpleParser: should parse [i] tag", () => {
  const result = parser.parse("[i]Italic text[/i]");
  assertEqual(result.html, "<em>Italic text</em>");
});

runTest("SimpleParser: should parse [url] tag with attribute", () => {
  const result = parser.parse("[url=https://example.com]Link[/url]");
  assertEqual(result.html, '<a href="https://example.com">Link</a>');
});

runTest("SimpleParser: should parse [url] tag without attribute", () => {
  const result = parser.parse("[url]https://example.com[/url]");
  assertEqual(
    result.html,
    '<a href="https://example.com">https://example.com</a>'
  );
});

runTest("SimpleParser: should parse [color] tag", () => {
  const result = parser.parse("[color=red]Red text[/color]");
  assertEqual(result.html, '<span style="color: red">Red text</span>');
});

runTest("SimpleParser: should parse [size] tag", () => {
  const result = parser.parse("[size=18]Large text[/size]");
  assertEqual(result.html, '<span style="font-size: 18px">Large text</span>');
});

runTest("SimpleParser: should parse [code] tag", () => {
  const result = parser.parse("[code]const x = 1;[/code]");
  assertEqual(result.html, "<pre><code>const x = 1;</code></pre>");
});

runTest("SimpleParser: should parse nested tags", () => {
  const result = parser.parse("[b][i]Nested[/i][/b]");
  assertEqual(result.html, "<strong><em>Nested</em></strong>");
});

runTest("SimpleParser: should parse multiple tags", () => {
  const result = parser.parse("[b]Bold[/b] and [i]Italic[/i]");
  assertContains(result.html, "<strong>Bold</strong>");
  assertContains(result.html, "<em>Italic</em>");
});

runTest("SimpleParser: should handle plain text", () => {
  const result = parser.parse("Plain text");
  assertEqual(result.html, "Plain text");
});

runTest("SimpleParser: should handle empty tags", () => {
  const result = parser.parse("[b][/b]");
  assertEqual(result.html, "<strong></strong>");
});

runTest("SimpleParser: should handle unknown tags", () => {
  const result = parser.parse("[unknown]text[/unknown]");
  assertContains(result.html, "[unknown]");
  assertContains(result.html, "[/unknown]");
});

runTest("SimpleParser: should handle unclosed tags gracefully", () => {
  const result = parser.parse("[b]Unclosed tag");
  assertContains(result.html, "Unclosed tag");
});

runTest("SimpleParser: should handle mismatched tags", () => {
  const result = parser.parse("[b][i]Mismatched[/b][/i]");
  assertTrue(result.html.length > 0);
});

runTest("SimpleParser: should parse [list] tag with ordered list", () => {
  const result = parser.parse("[list=1][*]Item 1[*]Item 2[/list]");
  assertContains(result.html, "<ol>");
  assertContains(result.html, "<li>Item 1");
  assertContains(result.html, "<li>Item 2");
  assertContains(result.html, "</ol>");
});

runTest("SimpleParser: should parse [list] tag with unordered list", () => {
  const result = parser.parse("[list][*]Item 1[*]Item 2[/list]");
  assertContains(result.html, "<ul>");
  assertContains(result.html, "<li>Item 1");
});

runTest("SimpleParser: should handle complex nested structure", () => {
  const input = "[b]Bold [i]and italic[/i] text[/b]";
  const result = parser.parse(input);
  assertContains(result.html, "<strong>");
  assertContains(result.html, "<em>");
  assertContains(result.html, "and italic");
});

runTest("SimpleParser: should parse multiple paragraphs", () => {
  const input = "[b]First[/b]\n\n[i]Second[/i]";
  const result = parser.parse(input);
  assertContains(result.html, "<strong>First</strong>");
  assertContains(result.html, "<em>Second</em>");
});

runTest("SimpleParser: should handle tag case insensitivity", () => {
  const result = parser.parse("[B]Bold[/B]");
  assertEqual(result.html, "<strong>Bold</strong>");
});

runTest("SimpleParser: should return token and AST counts", () => {
  const result = parser.parse("[b]Test[/b]");
  assertTrue(result.tokens > 0);
  assertTrue(result.ast > 0);
});

runTest("SimpleParser.buildSimpleAST: should build AST for simple tag", () => {
  const tokens = [
    { type: "OPENING_TAG", value: "b", attributes: {}, position: 0 },
    { type: "TEXT", value: "Text", attributes: {}, position: 3 },
    { type: "CLOSING_TAG", value: "b", attributes: {}, position: 7 },
  ];

  const ast = parser.buildSimpleAST(tokens);
  assertEqual(ast.length, 1);
  assertEqual(ast[0].type, "TAG");
  assertEqual(ast[0].tagName, "b");
  assertEqual(ast[0].children.length, 1);
  assertEqual(ast[0].children[0].value, "Text");
});

runTest("SimpleParser.buildSimpleAST: should handle nested tags", () => {
  const tokens = [
    { type: "OPENING_TAG", value: "b", attributes: {}, position: 0 },
    { type: "OPENING_TAG", value: "i", attributes: {}, position: 3 },
    { type: "TEXT", value: "Nested", attributes: {}, position: 6 },
    { type: "CLOSING_TAG", value: "i", attributes: {}, position: 12 },
    { type: "CLOSING_TAG", value: "b", attributes: {}, position: 16 },
  ];

  const ast = parser.buildSimpleAST(tokens);
  assertEqual(ast.length, 1);
  assertEqual(ast[0].tagName, "b");
  assertEqual(ast[0].children.length, 1);
  assertEqual(ast[0].children[0].tagName, "i");
});

runTest("SimpleParser.buildSimpleAST: should handle text at root level", () => {
  const tokens = [{ type: "TEXT", value: "Root text", attributes: {} }];

  const ast = parser.buildSimpleAST(tokens);
  assertEqual(ast.length, 1);
  assertEqual(ast[0].type, "TEXT");
  assertEqual(ast[0].value, "Root text");
});

runTest("SimpleParser.buildSimpleAST: should handle unclosed tags", () => {
  const tokens = [
    { type: "OPENING_TAG", value: "b", attributes: {}, position: 0 },
    { type: "TEXT", value: "Unclosed", attributes: {}, position: 3 },
  ];

  const ast = parser.buildSimpleAST(tokens);
  assertTrue(ast.length > 0);
});

runTest("Integration: should handle real-world forum post", () => {
  const input = `[b]Forum Post Title[/b]

Hello everyone!

This is a [i]typical[/i] forum post with [url=https://example.com]links[/url].

[code]const example = "code";[/code]

[color=blue]Important note[/color]`;

  const result = parser.parse(input);

  assertContains(result.html, "<strong>Forum Post Title</strong>");
  assertContains(result.html, "<em>typical</em>");
  assertContains(result.html, '<a href="https://example.com">links</a>');
  assertContains(result.html, "<pre><code>");
  assertContains(
    result.html,
    '<span style="color: blue">Important note</span>'
  );
  assertTrue(result.tokens > 0);
  assertTrue(result.ast > 0);
});

runTest("Integration: should handle large input", () => {
  const largeInput = "[b]Large text[/b] ".repeat(100);
  const result = parser.parse(largeInput);

  assertTrue(result.html.includes("<strong>Large text</strong>"));
  assertTrue(result.tokens > 100);
});

runTest("Integration: should handle deeply nested tags", () => {
  const input = "[b][i][color=red][size=14]Deep nesting[/size][/color][/i][/b]";
  const result = parser.parse(input);

  assertContains(result.html, "<strong>");
  assertContains(result.html, "<em>");
  assertContains(result.html, "color: red");
  assertContains(result.html, "font-size: 14px");
});

runTest("Integration: should handle mixed content correctly", () => {
  const input = "Plain text [b]bold[/b] more text [i]italic[/i] end";
  const result = parser.parse(input);

  assertContains(result.html, "Plain text");
  assertContains(result.html, "<strong>bold</strong>");
  assertContains(result.html, "more text");
  assertContains(result.html, "<em>italic</em>");
  assertContains(result.html, "end");
});

runTest("Edge case: empty input", () => {
  const result = parser.parse("");
  assertEqual(result.html, "");
  assertEqual(result.tokens, 0);
});

runTest("Edge case: only whitespace", () => {
  const result = parser.parse("   \n\n   ");
  assertTrue(result.html.includes("   "));
});

runTest("Edge case: malformed BBCode", () => {
  const result = parser.parse("[b[i]text[/i]");
  assertTrue(result.html.length >= 0);
});

runTest("Edge case: tag with special characters in attribute", () => {
  const result = parser.parse(
    "[url=https://example.com/path?a=1&b=2]Link[/url]"
  );
  assertContains(result.html, "https://example.com/path?a=1&b=2");
});

runTest("Edge case: consecutive tags", () => {
  const result = parser.parse("[b][i][u]Text[/u][/i][/b]");
  assertContains(result.html, "<strong>");
  assertContains(result.html, "<em>");
});

runTest("Edge case: tag at start and end", () => {
  const result = parser.parse("[b]Start[/b] middle [i]End[/i]");
  assertEqual(result.html.startsWith("<strong>"), true);
  assertEqual(result.html.endsWith("</em>"), true);
});

// Uncomment to see a failing test
// runTest("This test intentionally fails", () => {
//   const result = parser.parse("[b]Test[/b]");
//   assertEqual(result.html, "<wrong>Test</wrong>", "This should fail!");
// });
