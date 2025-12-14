import { Injectable } from "@nestjs/common";
import { LexerService } from "./lexer.service";
import { ASTBuilderService } from "./ast-builder.service";
import { HTMLGeneratorService } from "./html-generator.service";
import { SanitizerService } from "./sanitizer.service";
import { TagRegistryService } from "./tag-registry.service";
import {
  ParserConfigService,
  ErrorStrategy,
} from "../../config/parser-config.service";
import { RootNode } from "../interfaces/ast.interface";

export interface ParseResult {
  html: string;
  errors: string[];
  warnings: string[];
  ast?: RootNode;
}

@Injectable()
export class BBCodeParserService {
  constructor(
    private lexer: LexerService,
    private astBuilder: ASTBuilderService,
    private htmlGenerator: HTMLGeneratorService,
    private sanitizer: SanitizerService,
    private tagRegistry: TagRegistryService,
    private config: ParserConfigService
  ) {}

  parse(input: string): ParseResult {
    const startTime = this.config.enableProfiling ? Date.now() : 0;

    try {
      const tokens = this.lexer.tokenize(input);

      const { ast, errors, warnings } = this.astBuilder.buildAST(tokens);

      let html = this.htmlGenerator.generate(ast);

      html = this.sanitizer.sanitize(html);

      if (
        this.config.errorStrategy === ErrorStrategy.STRICT &&
        errors.length > 0
      ) {
        throw new Error(
          `Parsing failed with ${errors.length} error(s): ${errors.join(", ")}`
        );
      }

      const result: ParseResult = {
        html,
        errors,
        warnings,
      };

      if (this.config.enableProfiling) {
        const endTime = Date.now();
        result.warnings.push(`Parsing took ${endTime - startTime}ms`);
      }

      return result;
    } catch (error) {
      return {
        html: "",
        errors: [error.message],
        warnings: [],
      };
    }
  }

  validate(input: string): {
    valid: boolean;
    errors: string[];
    warnings: string[];
    ast: RootNode;
  } {
    try {
      const tokens = this.lexer.tokenize(input);
      const { ast, errors, warnings } = this.astBuilder.buildAST(tokens);

      return {
        valid: errors.length === 0,
        errors,
        warnings,
        ast,
      };
    } catch (error) {
      return {
        valid: false,
        errors: [error.message],
        warnings: [],
        ast: { type: "root", position: 0, children: [] },
      };
    }
  }

  toHTML(input: string): string {
    const result = this.parse(input);
    return result.html;
  }
}
