import { Injectable } from '@nestjs/common';
import { AnyASTNode, RootNode, TagNode, TextNode } from '../interfaces/ast.interface';
import { TagRegistryService } from './tag-registry.service';

@Injectable()
export class HTMLGeneratorService {
  constructor(private tagRegistry: TagRegistryService) {}

  generate(root: RootNode): string {
    return this.generateNode(root as AnyASTNode);
  }

  private generateNode(node: AnyASTNode): string {
    switch (node.type) {
      case 'root':
        return this.generateRoot(node);
      case 'tag':
        return this.generateTag(node);
      case 'text':
        return this.generateText(node);
      default:
        return '';
    }
  }

  private generateRoot(root: RootNode): string {
    return root.children.map(child => this.generateNode(child as AnyASTNode)).join('');
  }

  private generateTag(tag: TagNode): string {
    const handler = this.tagRegistry.getHandler(tag.tagName);

    if (!handler) {
      return this.escapeHtml(`[${tag.tagName}]`) +
             tag.children.map(child => this.generateNode(child as AnyASTNode)).join('') +
             this.escapeHtml(`[/${tag.tagName}]`);
    }

    try {
      return handler.toHTML(tag);
    } catch (error) {
      return this.escapeHtml(`[${tag.tagName}]`) +
             tag.children.map(child => this.generateNode(child as AnyASTNode)).join('') +
             this.escapeHtml(`[/${tag.tagName}]`);
    }
  }

  private generateText(text: TextNode): string {
    return this.escapeHtml(text.content);
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
}
