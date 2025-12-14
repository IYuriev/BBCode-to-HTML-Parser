import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

export enum ErrorStrategy {
  STRICT = "STRICT",
  LENIENT = "LENIENT",
  COLLECT_ERRORS = "COLLECT_ERRORS",
}

export enum SanitizationLevel {
  NONE = "NONE",
  BASIC = "BASIC",
  STRICT = "STRICT",
}

@Injectable()
export class ParserConfigService {
  constructor(private configService: ConfigService) {}

  get maxNestingDepth(): number {
    return this.configService.get<number>("PARSER_MAX_NESTING_DEPTH", 10);
  }

  get errorStrategy(): ErrorStrategy {
    const strategy = this.configService.get<string>(
      "PARSER_ERROR_STRATEGY",
      ErrorStrategy.COLLECT_ERRORS
    );
    return strategy as ErrorStrategy;
  }

  get sanitizationLevel(): SanitizationLevel {
    const level = this.configService.get<string>(
      "PARSER_SANITIZATION_LEVEL",
      SanitizationLevel.STRICT
    );
    return level as SanitizationLevel;
  }

  get allowedTags(): string[] {
    return this.configService.get<string[]>("PARSER_ALLOWED_TAGS", [
      "b",
      "i",
      "u",
      "s",
      "url",
      "img",
      "code",
      "quote",
      "color",
      "size",
      "list",
    ]);
  }

  get enableProfiling(): boolean {
    return this.configService.get<boolean>("PARSER_ENABLE_PROFILING", false);
  }
}
