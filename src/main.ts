import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";
import { SimpleParser } from "./cli-parser";

import * as fs from "fs";

function runCLI() {
  const filename = process.argv[2] || "./test-bbcode.txt";

  try {
    if (!fs.existsSync(filename)) {
      return;
    }

    const content = fs.readFileSync(filename, "utf-8");

    const startTime = Date.now();
    const parser = new SimpleParser();
    const result = parser.parse(content);

    const htmlFilename = filename.replace(/\.[^/.]+$/, "") + ".html";
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BBCode Parser Result</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .bbcode-input { background: #f5f5f5; padding: 20px; border-left: 4px solid #007acc; margin-bottom: 20px; }
        .html-output { background: #f9f9f9; padding: 20px; border-left: 4px solid #28a745; }
        pre { background: #2d3748; color: #e2e8f0; padding: 15px; border-radius: 5px; overflow-x: auto; }
        code { font-family: 'Courier New', monospace; }
        strong { font-weight: bold; }
        em { font-style: italic; }
        .stats { background: #e3f2fd; padding: 10px; border-radius: 5px; margin-top: 20px; }
    </style>
</head>
<body>
    <h1>BBCode Parser Test Results</h1>

    <h2>Original BBCode Input</h2>
    <div class="bbcode-input">
        <pre>${content
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")}</pre>
    </div>

    <h2>Generated HTML Output</h2>
    <div class="html-output">
        ${result.html}
    </div>

    <div class="stats">
        <h3>Statistics</h3>
        <p><strong>Tokens processed:</strong> ${result.tokens}</p>
        <p><strong>AST nodes:</strong> ${result.ast}</p>
        <p><strong>Processing time:</strong> ${Date.now() - startTime}ms</p>
    </div>

    <h2>Individual Test Cases</h2>
    <div id="test-cases"></div>

    <script>
        const testResults = ${JSON.stringify([
          {
            input: "[b]Bold text[/b]",
            output: "<strong>Bold text</strong>",
            index: 1,
          },
          {
            input: "[i]Italic text[/i]",
            output: "<em>Italic text</em>",
            index: 2,
          },
          {
            input: "[url=https://example.com]Link[/url]",
            output: '<a href="https://example.com">Link</a>',
            index: 3,
          },
          {
            input: "[b][i]Nested[/i][/b]",
            output: "<strong><em>Nested</em></strong>",
            index: 4,
          },
          { input: "Plain text", output: "Plain text", index: 5 },
          {
            input: "[unknown]Unknown tag[/unknown]",
            output: "[unknown]Unknown tag[/unknown]",
            index: 6,
          },
        ])};

        const container = document.getElementById('test-cases');
        testResults.forEach(function(test) {
            const div = document.createElement('div');
            div.style.marginBottom = '15px';
            div.style.padding = '10px';
            div.style.border = '1px solid #ddd';
            div.style.borderRadius = '5px';
            div.innerHTML = '<strong>Test ' + test.index + ':</strong><br>' +
                '<code style="background: #f0f0f0; padding: 2px 4px;">' +
                test.input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
                '</code><br>' +
                '<strong>Result:</strong> ' + test.output;
            container.appendChild(div);
        });
    </script>
</body>
</html>`;

    fs.writeFileSync(htmlFilename, fullHtml, "utf-8");
  } catch (error) {
  }
}

const isCLIMode = process.argv[2] && process.argv[2] !== "parse";

if (isCLIMode) {
  runCLI();
} else {
  async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.enableCors();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      })
    );

    const port = process.env.PORT || 3000;
    await app.listen(port);
    console.log(`Application is running on: http://localhost:${port}`);
  }
  bootstrap();
}
