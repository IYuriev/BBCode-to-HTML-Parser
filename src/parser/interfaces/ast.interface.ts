export interface ASTNode {
  type: string;
  position: number;
}

export interface TextNode extends ASTNode {
  type: "text";
  content: string;
}

export interface TagNode extends ASTNode {
  type: "tag";
  tagName: string;
  attributes: Record<string, string>;
  children: ASTNode[];
  isSelfClosing: boolean;
}

export interface RootNode extends ASTNode {
  type: "root";
  children: ASTNode[];
}

export type AnyASTNode = TextNode | TagNode | RootNode;
