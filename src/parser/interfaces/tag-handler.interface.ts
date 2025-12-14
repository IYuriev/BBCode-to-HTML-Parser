import { TagNode } from "./ast.interface";

export interface TagHandler {
  toHTML(node: TagNode): string;
  validate?(node: TagNode): { valid: boolean; errors: string[] };
}

export interface TagDefinition {
  name: string;
  handler: TagHandler;
  allowedAttributes?: string[];
  requiredAttributes?: string[];
  selfClosing?: boolean;
}
