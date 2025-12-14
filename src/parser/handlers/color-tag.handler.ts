import { TagHandler } from "../interfaces/tag-handler.interface";
import { TagNode } from "../interfaces/ast.interface";
import { SimpleTagHandler } from "./simple-tag.handler";

export class ColorTagHandler extends SimpleTagHandler implements TagHandler {
  constructor() {
    super("span", ["style"]);
  }

  toHTML(node: TagNode): string {
    const color = node.attributes.value;

    if (!color || !this.isValidColor(color)) {
      return this.renderChildren(node.children);
    }

    const content = this.renderChildren(node.children);
    const safeColor = this.escapeAttribute(color);

    return `<span style="color: ${safeColor}">${content}</span>`;
  }

  private isValidColor(color: string): boolean {
    if (/^#[0-9a-fA-F]{3,6}$/.test(color)) {
      return true;
    }

    const namedColors = [
      "black",
      "white",
      "red",
      "green",
      "blue",
      "yellow",
      "orange",
      "purple",
      "pink",
      "gray",
      "grey",
      "brown",
      "cyan",
      "magenta",
      "lime",
      "maroon",
      "navy",
      "olive",
      "silver",
      "teal",
      "violet",
    ];

    return namedColors.includes(color.toLowerCase());
  }
}
