# BBCode to HTML Parser Service

A robust BBCode to HTML parser service built with NestJS and TypeScript. This project implements a complete BBCode parsing pipeline with security features, error handling, and extensible architecture.

## Features

- **Token-based parsing** with O(n) time complexity
- **Security-focused** with XSS prevention using sanitize-html
- **Extensible tag system** with custom handlers
- **Comprehensive error handling** with configurable strategies
- **REST API** with Swagger documentation
- **TypeScript** with full type safety

## Supported BBCode Tags

| BBCode                      | HTML Output                                 | Description        |
| --------------------------- | ------------------------------------------- | ------------------ |
| `[b]text[/b]`               | `<strong>text</strong>`                     | Bold text          |
| `[i]text[/i]`               | `<em>text</em>`                             | Italic text        |
| `[u]text[/u]`               | `<u>text</u>`                               | Underlined text    |
| `[s]text[/s]`               | `<del>text</del>`                           | Strikethrough text |
| `[url=link]text[/url]`      | `<a href="link">text</a>`                   | Hyperlink          |
| `[img]url[/img]`            | `<img src="url" alt=""/>`                   | Image              |
| `[code]text[/code]`         | `<pre><code>text</code></pre>`              | Code block         |
| `[quote]text[/quote]`       | `<blockquote>text</blockquote>`             | Quote              |
| `[color=value]text[/color]` | `<span style="color:value">text</span>`     | Colored text       |
| `[size=value]text[/size]`   | `<span style="font-size:value">text</span>` | Sized text         |
| `[list][*]item[/list]`      | `<ul><li>item</li></ul>`                    | List               |

1. **LexerService** - Tokenizes BBCode input into tokens
2. **ASTBuilderService** - Builds Abstract Syntax Tree from tokens
3. **TagRegistryService** - Manages tag definitions and handlers
4. **HTMLGeneratorService** - Generates HTML from AST
5. **SanitizerService** - Sanitizes output to prevent XSS
6. **BBCodeParserService** - Orchestrates the entire parsing pipeline

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file with the following variables:

```env
PARSER_MAX_NESTING_DEPTH=10
PARSER_ERROR_STRATEGY=COLLECT_ERRORS  # STRICT, LENIENT, COLLECT_ERRORS
PARSER_SANITIZATION_LEVEL=STRICT      # NONE, BASIC, STRICT
PARSER_ENABLE_PROFILING=false
PORT=3000
```

## Running the Application

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Parse BBCode

```http
POST /parser/parse
Content-Type: application/json

{
  "input": "[b]Hello World[/b]"
}
```

Response:

```json
{
  "html": "<strong>Hello World</strong>",
  "errors": [],
  "warnings": []
}
```

### Validate BBCode

```http
POST /parser/validate
Content-Type: application/json

{
  "input": "[b]Hello World[/b]"
}
```

Response:

```json
{
  "valid": true,
  "errors": [],
  "ast": { ... }
}
```

## Manual Testing

The application supports CLI mode for direct file parsing:

```bash
# Test with a specific file
npm run parse your-file.txt

# Example
npm run parse file.txt
```

The script will:

- Parse the BBCode content
- Display results in the console
- **Create an HTML file** with formatted results that you can open in your browser

The generated HTML file includes:

- Original BBCode input
- Generated HTML output
- Processing statistics
- Individual test case results
- Styled presentation for easy viewing

## Testing

```bash
# Unit tests
npm run test
```

## Security

- XSS prevention through HTML sanitization
- Configurable sanitization levels
- URL validation for links and images
- Attribute validation and escaping

## Extensibility

The parser is designed to be easily extensible:

1. Create a new tag handler implementing `TagHandler` interface
2. Register it with `TagRegistryService.registerTag()`
3. The handler will automatically be available for parsing

## Error Handling

Three error strategies are supported:

- **STRICT**: Fail on any error
- **LENIENT**: Continue parsing, ignore invalid tags
- **COLLECT_ERRORS**: Continue parsing but collect all errors
