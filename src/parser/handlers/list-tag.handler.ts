import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";

export class ListTagHandler implements TagHandler {
  toHTML(node: TagNode): string {
    const listType = node.attributes.value || "ul";
    const isOrdered = listType === "1" || listType.toLowerCase() === "ordered";

    const tagName = isOrdered ? "ol" : "ul";
    let content = "";

    for (const child of node.children) {
      if (child.type === "tag" && (child as any).tagName === "*") {
        const listItemContent = (child as any).children
          .map((c: any) =>
            c.type === "text" ? this.escapeHtml(c.content) : ""
          )
          .join("");
        content += `<li>${listItemContent}</li>`;
      }
    }

    return `<${tagName}>${content}</${tagName}>`;
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;");
  }
}
