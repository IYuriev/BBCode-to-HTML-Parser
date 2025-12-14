import { Injectable } from "@nestjs/common";
import { Token, TokenType } from "../interfaces/token.interface";

@Injectable()
export class LexerService {
  tokenize(input: string): Token[] {
    const tokens: Token[] = [];
    let position = 0;

    while (position < input.length) {
      const char = input[position];

      if (char === "[") {
        const tagResult = this.parseTag(input, position);
        if (tagResult) {
          tokens.push(tagResult.token);
          position = tagResult.newPosition;
          continue;
        }
      }

      const textResult = this.parseText(input, position);
      if (textResult) {
        tokens.push(textResult.token);
        position = textResult.newPosition;
      } else {
        position++;
      }
    }

    return tokens;
  }

  private parseTag(
    input: string,
    startPos: number
  ): { token: Token; newPosition: number } | null {
    if (input[startPos] !== "[") return null;

    let pos = startPos + 1;
    let tagContent = "";

    while (pos < input.length && input[pos] !== "]") {
      tagContent += input[pos];
      pos++;
    }

    if (pos >= input.length || input[pos] !== "]") {
      return null;
    }

    const fullTag = `[${tagContent}]`;
    pos++;

    const tagInfo = this.parseTagContent(tagContent.trim());

    return {
      token: {
        type: tagInfo.type,
        value: tagInfo.tagName,
        attributes: tagInfo.attributes,
        position: startPos,
        raw: fullTag,
      },
      newPosition: pos,
    };
  }

  private parseTagContent(content: string): {
    type: TokenType;
    tagName: string;
    attributes: Record<string, string>;
  } {
    if (content.startsWith("/")) {
      return {
        type: TokenType.CLOSING_TAG,
        tagName: content.substring(1).toLowerCase(),
        attributes: {},
      };
    }

    if (content.endsWith("/")) {
      const tagContent = content.slice(0, -1).trim();
      const { tagName, attributes } = this.parseTagAttributes(tagContent);
      return {
        type: TokenType.SELF_CLOSING_TAG,
        tagName: tagName.toLowerCase(),
        attributes,
      };
    }

    const { tagName, attributes } = this.parseTagAttributes(content);
    return {
      type: TokenType.OPENING_TAG,
      tagName: tagName.toLowerCase(),
      attributes,
    };
  }

  private parseTagAttributes(content: string): {
    tagName: string;
    attributes: Record<string, string>;
  } {
    const parts = content.split("=");
    const tagName = parts[0].trim();

    if (parts.length === 1) {
      return { tagName, attributes: {} };
    }

    const attributes: Record<string, string> = {};
    const valuePart = parts.slice(1).join("=").trim();

    if (valuePart) {
      const cleanValue = valuePart.replace(/^["']|["']$/g, "");
      attributes["value"] = cleanValue;
    }

    return { tagName, attributes };
  }

  private parseText(
    input: string,
    startPos: number
  ): { token: Token; newPosition: number } | null {
    let pos = startPos;
    let text = "";

    while (pos < input.length) {
      const char = input[pos];
      if (char === "[") {
        if (pos + 1 < input.length && this.isValidTagStart(input, pos)) {
          break;
        }
      }
      text += char;
      pos++;
    }

    if (!text) return null;

    return {
      token: {
        type: TokenType.TEXT,
        value: text,
        attributes: {},
        position: startPos,
        raw: text,
      },
      newPosition: pos,
    };
  }

  private isValidTagStart(input: string, pos: number): boolean {
    if (input[pos] !== "[") return false;

    const nextChar = input[pos + 1];
    if (!nextChar) return false;

    return /^[a-zA-Z0-9_/]$/.test(nextChar);
  }
}
