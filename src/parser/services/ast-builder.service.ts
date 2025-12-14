import { Injectable } from "@nestjs/common";
import { Token, TokenType } from "../interfaces/token.interface";
import { RootNode, TagNode, TextNode } from "../interfaces/ast.interface";
import { TagRegistryService } from "./tag-registry.service";
import {
  ParserConfigService,
  ErrorStrategy,
} from "../../config/parser-config.service";

@Injectable()
export class ASTBuilderService {
  constructor(
    private tagRegistry: TagRegistryService,
    private config: ParserConfigService
  ) {}

  buildAST(tokens: Token[]): {
    ast: RootNode;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    const root: RootNode = {
      type: "root",
      position: 0,
      children: [],
    };

    const stack: TagNode[] = [];
    let currentParent: RootNode | TagNode = root;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      switch (token.type) {
        case TokenType.TEXT:
          const textNode: TextNode = {
            type: "text",
            position: token.position,
            content: token.value,
          };
          currentParent.children.push(textNode);
          break;

        case TokenType.OPENING_TAG:
          if (!this.tagRegistry.isTagRegistered(token.value)) {
            warnings.push(`Unknown tag: [${token.value}]`);
            if (this.config.errorStrategy === ErrorStrategy.STRICT) {
              errors.push(`Unknown tag: [${token.value}]`);
              continue;
            }
            const textNode: TextNode = {
              type: "text",
              position: token.position,
              content: token.raw,
            };
            currentParent.children.push(textNode);
            continue;
          }

          const attrValidation = this.tagRegistry.validateTagAttributes(
            token.value,
            token.attributes
          );
          if (!attrValidation.valid) {
            errors.push(...attrValidation.errors);
            if (this.config.errorStrategy === ErrorStrategy.STRICT) {
              continue;
            }
          }

          const tagNode: TagNode = {
            type: "tag",
            position: token.position,
            tagName: token.value,
            attributes: token.attributes,
            children: [],
            isSelfClosing: false,
          };

          if (stack.length >= this.config.maxNestingDepth) {
            errors.push(`Maximum nesting depth exceeded at [${token.value}]`);
            continue;
          }

          currentParent.children.push(tagNode);
          stack.push(tagNode);
          currentParent = tagNode;
          break;

        case TokenType.CLOSING_TAG:
          if (stack.length === 0) {
            errors.push(`Unexpected closing tag: [/${token.value}]`);
            continue;
          }

          const topTag = stack[stack.length - 1];
          if (topTag.tagName !== token.value) {
            errors.push(
              `Mismatched tags: expected [/${topTag.tagName}], got [/${token.value}]`
            );
            if (this.config.errorStrategy === ErrorStrategy.STRICT) {
              continue;
            }
            const matchingIndex = stack.findIndex(
              (tag) => tag.tagName === token.value
            );
            if (matchingIndex !== -1) {
              stack.splice(matchingIndex);
              currentParent = stack.length > 0 ? stack[stack.length - 1] : root;
            }
          } else {
            stack.pop();
            currentParent = stack.length > 0 ? stack[stack.length - 1] : root;
          }
          break;

        case TokenType.SELF_CLOSING_TAG:
          if (!this.tagRegistry.isTagRegistered(token.value)) {
            warnings.push(`Unknown self-closing tag: [${token.value}/]`);
            continue;
          }

          const selfClosingTag: TagNode = {
            type: "tag",
            position: token.position,
            tagName: token.value,
            attributes: token.attributes,
            children: [],
            isSelfClosing: true,
          };

          currentParent.children.push(selfClosingTag);
          break;
      }
    }

    if (stack.length > 0) {
      for (const unclosedTag of stack) {
        errors.push(`Unclosed tag: [${unclosedTag.tagName}]`);
      }
    }

    return { ast: root, errors, warnings };
  }
}
