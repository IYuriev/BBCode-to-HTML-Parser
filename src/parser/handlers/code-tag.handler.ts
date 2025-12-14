import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";
import { SimpleTagHandler } from "./simple-tag.handler";

export class CodeTagHandler extends SimpleTagHandler implements TagHandler {
  constructor() {
    super("code", ["class"]);
  }

  toHTML(node: TagNode): string {
    const language = node.attributes.value;
    const content = this.renderChildren(node.children);

    const escapedContent = content
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const codeElement = language
      ? `<code class="language-${this.escapeAttribute(
          language
        )}">${escapedContent}</code>`
      : `<code>${escapedContent}</code>`;

    return `<pre>${codeElement}</pre>`;
  }
}
