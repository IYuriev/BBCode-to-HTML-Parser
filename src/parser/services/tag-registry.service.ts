import { Injectable } from "@nestjs/common";
import { TagHandler, TagDefinition } from "../interfaces/tag-handler.interface";

@Injectable()
export class TagRegistryService {
  private handlers = new Map<string, TagHandler>();
  private definitions = new Map<string, TagDefinition>();

  registerTag(definition: TagDefinition): void {
    const tagName = definition.name.toLowerCase();
    this.handlers.set(tagName, definition.handler);
    this.definitions.set(tagName, definition);
  }

  getHandler(tagName: string): TagHandler | undefined {
    return this.handlers.get(tagName.toLowerCase());
  }

  getDefinition(tagName: string): TagDefinition | undefined {
    return this.definitions.get(tagName.toLowerCase());
  }

  getRegisteredTags(): string[] {
    return Array.from(this.handlers.keys());
  }

  isTagRegistered(tagName: string): boolean {
    return this.handlers.has(tagName.toLowerCase());
  }

  validateTagAttributes(
    tagName: string,
    attributes: Record<string, string>
  ): { valid: boolean; errors: string[] } {
    const definition = this.getDefinition(tagName);
    if (!definition) {
      return { valid: false, errors: [`Unknown tag: ${tagName}`] };
    }

    const errors: string[] = [];

    if (definition.requiredAttributes) {
      for (const requiredAttr of definition.requiredAttributes) {
        if (!(requiredAttr in attributes)) {
          errors.push(`Missing required attribute: ${requiredAttr}`);
        }
      }
    }

    if (definition.allowedAttributes) {
      for (const attr in attributes) {
        if (!definition.allowedAttributes.includes(attr)) {
          errors.push(`Unknown attribute: ${attr}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
