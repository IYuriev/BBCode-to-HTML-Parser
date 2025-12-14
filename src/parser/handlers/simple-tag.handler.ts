import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";

export class SimpleTagHandler implements TagHandler {
  constructor(
    private htmlTag: string,
    private allowedAttributes: string[] = []
  ) {}

  toHTML(node: TagNode): string {
    const attributes = this.buildAttributesString(node.attributes);
    const content = this.renderChildren(node.children);

    return `<${this.htmlTag}${attributes}>${content}</${this.htmlTag}>`;
  }

  protected buildAttributesString(attributes: Record<string, string>): string {
    const attrStrings: string[] = [];

    for (const [key, value] of Object.entries(attributes)) {
      if (this.allowedAttributes.includes(key)) {
        attrStrings.push(`${key}="${this.escapeAttribute(value)}"`);
      }
    }

    return attrStrings.length > 0 ? " " + attrStrings.join(" ") : "";
  }

  protected renderChildren(children: TagNode["children"]): string {
    return children
      .map((child) => {
        if (child.type === "text") {
          return this.escapeHtml((child as any).content);
        } else if (child.type === "tag") {
          return "";
        }
        return "";
      })
      .join("");
  }

  protected escapeHtml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;");
  }

  protected escapeAttribute(value: string): string {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;");
  }
}
