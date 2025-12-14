import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";
import { SimpleTagHandler } from "./simple-tag.handler";

export class UrlTagHandler extends SimpleTagHandler implements TagHandler {
  constructor() {
    super("a", ["href"]);
  }

  toHTML(node: TagNode): string {
    const url = node.attributes.value || this.renderChildren(node.children);
    const text = node.attributes.value
      ? this.renderChildren(node.children)
      : url;

    if (!this.isValidUrl(url)) {
      return this.escapeHtml(
        `[url]${this.renderChildren(node.children)}[/url]`
      );
    }

    const safeUrl = this.escapeAttribute(url);
    const safeText = this.escapeHtml(text);

    return `<a href="${safeUrl}">${safeText}</a>`;
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return /^https?:\/\//i.test(url) || /^\/\//.test(url) || /^\//.test(url);
    }
  }
}
