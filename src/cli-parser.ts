export class TagRegistry {
  handlers = new Map();

  registerTag(definition: any) {
    this.handlers.set(definition.name, definition.handler);
  }

  getHandler(tagName: string) {
    return this.handlers.get(tagName);
  }

  isTagRegistered(tagName: string) {
    return this.handlers.has(tagName);
  }
}

export class SimpleLexer {
  tokenize(input: string) {
    const tokens = [];
    let pos = 0;

    while (pos < input.length) {
      if (input[pos] === "[") {
        const tagResult = this.parseTag(input, pos);
        if (tagResult) {
          tokens.push(tagResult.token);
          pos = tagResult.newPos;
          continue;
        }
      }

      const textResult = this.parseText(input, pos);
      if (textResult) {
        tokens.push(textResult.token);
        pos = textResult.newPos;
      } else {
        pos++;
      }
    }

    return tokens;
  }

  parseTag(input: string, startPos: number) {
    if (input[startPos] !== "[") return null;

    let pos = startPos + 1;
    let content = "";

    while (pos < input.length && input[pos] !== "]") {
      content += input[pos];
      pos++;
    }

    if (pos >= input.length || input[pos] !== "]") return null;

    const fullTag = `[${content}]`;
    pos++;

    const isClosing = content.startsWith("/");
    let tagName,
      attributes = {};

    if (isClosing) {
      tagName = content.substring(1);
    } else {
      const parsed = this.parseTagAttributes(content);
      tagName = parsed.tagName;
      attributes = parsed.attributes;
    }

    const type = isClosing ? "CLOSING_TAG" : "OPENING_TAG";

    return {
      token: {
        type,
        value: tagName.toLowerCase(),
        attributes,
        position: startPos,
        raw: fullTag,
      },
      newPos: pos,
    };
  }

  parseTagAttributes(content: string) {
    const trimmed = content.trim();

    if (trimmed.includes(" ")) {
      const parts = trimmed.split(/\s+/);
      const tagName = parts[0];
      const attributes = {};

      for (let i = 1; i < parts.length; i++) {
        const attrPart = parts[i];
        const equalIndex = attrPart.indexOf("=");
        if (equalIndex !== -1) {
          const attrName = attrPart.substring(0, equalIndex);
          const attrValue = attrPart
            .substring(equalIndex + 1)
            .replace(/^["']|["']$/g, "");
          attributes[attrName] = attrValue;
        }
      }

      return { tagName, attributes };
    } else {
      const equalIndex = trimmed.indexOf("=");
      if (equalIndex === -1) {
        return { tagName: trimmed, attributes: {} };
      } else {
        const tagName = trimmed.substring(0, equalIndex);
        const value = trimmed
          .substring(equalIndex + 1)
          .replace(/^["']|["']$/g, "");
        return { tagName, attributes: { value } };
      }
    }
  }

  parseText(input: string, startPos: number) {
    let pos = startPos;
    let text = "";

    while (pos < input.length) {
      if (input[pos] === "[") break;
      text += input[pos];
      pos++;
    }

    if (!text) return null;

    return {
      token: {
        type: "TEXT",
        value: text,
        attributes: {},
        position: startPos,
        raw: text,
      },
      newPos: pos,
    };
  }
}

export class SimpleParser {
  tagRegistry: TagRegistry;
  lexer: SimpleLexer;

  constructor() {
    this.tagRegistry = new TagRegistry();
    this.lexer = new SimpleLexer();
    this.registerBasicTags();
  }

  registerBasicTags() {
    // Bold
    this.tagRegistry.registerTag({
      name: "b",
      handler: {
        toHTML: (node) =>
          `<strong>${this.renderChildren(node.children)}</strong>`,
      },
    });

    // Italic
    this.tagRegistry.registerTag({
      name: "i",
      handler: {
        toHTML: (node) => `<em>${this.renderChildren(node.children)}</em>`,
      },
    });

    // URL
    this.tagRegistry.registerTag({
      name: "url",
      handler: {
        toHTML: (node) => {
          const url =
            node.attributes.value || this.renderChildren(node.children);
          const text = node.attributes.value
            ? this.renderChildren(node.children)
            : url;
          return `<a href="${url}">${text}</a>`;
        },
      },
    });

    // Color
    this.tagRegistry.registerTag({
      name: "color",
      handler: {
        toHTML: (node) => {
          const color = node.attributes.value;
          const content = this.renderChildren(node.children);
          return `<span style="color: ${color}">${content}</span>`;
        },
      },
    });

    // Size
    this.tagRegistry.registerTag({
      name: "size",
      handler: {
        toHTML: (node) => {
          const size = node.attributes.value;
          const content = this.renderChildren(node.children);
          return `<span style="font-size: ${size}px">${content}</span>`;
        },
      },
    });

    // Image
    this.tagRegistry.registerTag({
      name: "img",
      handler: {
        toHTML: (node) => {
          const src = this.renderChildren(node.children).trim();
          const width = node.attributes.value || node.attributes.width || "200";
          const height = node.attributes.height || "";
          const alt = node.attributes.alt || "";
          const heightAttr = height ? ` height="${height}"` : "";
          return `<img src="${src}" alt="${alt}" width="${width}"${heightAttr}>`;
        },
      },
    });

    // Code
    this.tagRegistry.registerTag({
      name: "code",
      handler: {
        toHTML: (node) => {
          const content = this.renderChildren(node.children);
          return `<pre><code>${content}</code></pre>`;
        },
      },
    });

    this.tagRegistry.registerTag({
      name: "u",
      handler: {
        toHTML: (node) => `<u>${this.renderChildren(node.children)}</u>`,
      },
    });

    this.tagRegistry.registerTag({
      name: "s",
      handler: {
        toHTML: (node) => `<del>${this.renderChildren(node.children)}</del>`,
      },
    });

    this.tagRegistry.registerTag({
      name: "quote",
      handler: {
        toHTML: (node) => {
          const content = this.renderChildren(node.children);
          return `<blockquote>${content}</blockquote>`;
        },
      },
    });

    this.tagRegistry.registerTag({
      name: "list",
      handler: {
        toHTML: (node) => {
          const listType = node.attributes.value;
          const tag = listType === "1" ? "ol" : "ul";
          let content = "";

          for (const child of node.children) {
            if (child.type === "TAG" && child.tagName === "*") {
              const listItemContent = this.renderChildren(child.children || []);
              content += `<li>${listItemContent}</li>\n`;
            } else if (child.type === "TEXT" && child.value.trim()) {
            }
          }

          return `<${tag}>\n${content}</${tag}>`;
        },
      },
    });

    this.tagRegistry.registerTag({
      name: "*",
      handler: {
        toHTML: (node) => {
          const content = this.renderChildren(node.children || []);
          return content;
        },
      },
    });
  }

  renderChildren(children: any[]) {
    return children
      .map((child) => {
        if (child.type === "TEXT") {
          return this.convertLineBreaks(child.value);
        } else if (child.type === "TAG") {
          const handler = this.tagRegistry.getHandler(child.tagName);
          if (handler) {
            return handler.toHTML(child);
          }
          return `[${child.tagName}]${this.renderChildren(
            child.children || []
          )}[/${child.tagName}]`;
        }
        return "";
      })
      .join("");
  }

  convertLineBreaks(text: string): string {
    return text.replace(/\n\n+/g, "<br><br>").replace(/\n/g, "<br>");
  }

  parse(input: string) {
    const tokens = this.lexer.tokenize(input);
    const ast = this.buildSimpleAST(tokens);
    const html = this.generateHTML(ast);

    return {
      html,
      tokens: tokens.length,
      ast: ast.length,
    };
  }

  buildSimpleAST(tokens: any[]) {
    const ast = [];
    const stack = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      if (token.type === "TEXT") {
        if (stack.length === 0) {
          ast.push(token);
        } else {
          stack[stack.length - 1].children =
            stack[stack.length - 1].children || [];
          stack[stack.length - 1].children.push(token);
        }
      } else if (token.type === "OPENING_TAG") {
        if (token.value === "*") {
          const node = {
            type: "TAG",
            tagName: token.value,
            attributes: token.attributes,
            children: [],
            position: token.position,
          };

          i++;
          while (i < tokens.length) {
            const nextToken = tokens[i];

            if (
              (nextToken.type === "OPENING_TAG" && nextToken.value === "*") ||
              (nextToken.type === "CLOSING_TAG" && nextToken.value === "list")
            ) {
              i--;
              break;
            }

            if (nextToken.type === "TEXT") {
              node.children.push(nextToken);
              i++;
            } else if (nextToken.type === "OPENING_TAG") {
              const tagNode = {
                type: "TAG",
                tagName: nextToken.value,
                attributes: nextToken.attributes,
                children: [],
                position: nextToken.position,
              };

              const tempStack = [tagNode];
              i++;

              while (i < tokens.length && tempStack.length > 0) {
                const innerToken = tokens[i];

                if (innerToken.type === "TEXT") {
                  tempStack[tempStack.length - 1].children.push(innerToken);
                } else if (innerToken.type === "OPENING_TAG") {
                  const innerNode = {
                    type: "TAG",
                    tagName: innerToken.value,
                    attributes: innerToken.attributes,
                    children: [],
                    position: innerToken.position,
                  };
                  tempStack.push(innerNode);
                } else if (innerToken.type === "CLOSING_TAG") {
                  for (let j = tempStack.length - 1; j >= 0; j--) {
                    if (tempStack[j].tagName === innerToken.value) {
                      const completedNode = tempStack[j];
                      tempStack.splice(j, 1);

                      if (tempStack.length === 0) {
                        node.children.push(completedNode);
                      } else {
                        tempStack[tempStack.length - 1].children.push(
                          completedNode
                        );
                      }
                      break;
                    }
                  }
                }
                i++;
              }
              i--;
            } else {
              i++;
            }
          }

          if (stack.length > 0) {
            stack[stack.length - 1].children.push(node);
          } else {
            ast.push(node);
          }
        } else {
          const node = {
            type: "TAG",
            tagName: token.value,
            attributes: token.attributes,
            children: [],
            position: token.position,
          };
          stack.push(node);
        }
      } else if (token.type === "CLOSING_TAG") {
        if (stack.length > 0) {
          let found = false;
          for (let j = stack.length - 1; j >= 0; j--) {
            if (stack[j].tagName === token.value) {
              const node = stack[j];
              stack.splice(j, 1);

              if (stack.length === 0) {
                ast.push(node);
              } else {
                stack[stack.length - 1].children =
                  stack[stack.length - 1].children || [];
                stack[stack.length - 1].children.push(node);
              }
              found = true;
              break;
            }
          }
        }
      }
    }

    while (stack.length > 0) {
      const node = stack.pop();
      if (stack.length === 0) {
        ast.push(node);
      } else {
        stack[stack.length - 1].children =
          stack[stack.length - 1].children || [];
        stack[stack.length - 1].children.push(node);
      }
    }

    return ast;
  }

  generateHTML(ast: any[]) {
    return ast
      .map((node) => {
        if (node.type === "TEXT") {
          return this.convertLineBreaks(node.value);
        } else if (node.type === "TAG") {
          const handler = this.tagRegistry.getHandler(node.tagName);
          if (handler) {
            return handler.toHTML(node);
          }
          return `[${node.tagName}]${
            node.children
              ? node.children.map((c) => this.generateHTML([c])).join("")
              : ""
          }[/${node.tagName}]`;
        }
        return "";
      })
      .join("");
  }
}
