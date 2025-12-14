import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";
import { SimpleTagHandler } from "./simple-tag.handler";

export class SizeTagHandler extends SimpleTagHandler implements TagHandler {
  constructor() {
    super("span", ["style"]);
  }

  toHTML(node: TagNode): string {
    const size = node.attributes.value;

    if (!size || !this.isValidSize(size)) {
      return this.renderChildren(node.children);
    }

    const content = this.renderChildren(node.children);
    const safeSize = this.escapeAttribute(size);

    return `<span style="font-size: ${safeSize}">${content}</span>`;
  }

  private isValidSize(size: string): boolean {
    if (/^\d+(px)?$/.test(size)) {
      const numSize = parseInt(size);
      return numSize >= 8 && numSize <= 72;
    }

    if (/^\d+%$/.test(size)) {
      const numSize = parseInt(size);
      return numSize >= 50 && numSize <= 200;
    }

    const namedSizes = [
      "xx-small",
      "x-small",
      "small",
      "medium",
      "large",
      "x-large",
      "xx-large",
    ];
    return namedSizes.includes(size.toLowerCase());
  }
}
