import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";
import { SimpleTagHandler } from "./simple-tag.handler";

export class ImgTagHandler extends SimpleTagHandler implements TagHandler {
  constructor() {
    super("img", ["src", "alt", "width", "height"]);
  }

  toHTML(node: TagNode): string {
    const src = node.attributes.value || this.renderChildren(node.children);

    if (!src || !this.isValidImageUrl(src)) {
      return this.escapeHtml(
        `[img]${this.renderChildren(node.children)}[/img]`
      );
    }

    const attributes: Record<string, string> = {
      src: this.escapeAttribute(src),
      alt: node.attributes.alt || "",
    };

    if (node.attributes.width && /^\d+$/.test(node.attributes.width)) {
      attributes.width = node.attributes.width;
    }
    if (node.attributes.height && /^\d+$/.test(node.attributes.height)) {
      attributes.height = node.attributes.height;
    }

    const attrString = Object.entries(attributes)
      .map(([key, value]) => `${key}="${value}"`)
      .join(" ");

    return `<img ${attrString}>`;
  }

  private isValidImageUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url);
    }
  }
}
