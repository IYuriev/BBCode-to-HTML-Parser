import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ParserController } from "./parser.controller";
import { BBCodeParserService } from "./services/bbcode-parser.service";
import { LexerService } from "./services/lexer.service";
import { ASTBuilderService } from "./services/ast-builder.service";
import { HTMLGeneratorService } from "./services/html-generator.service";
import { SanitizerService } from "./services/sanitizer.service";
import { TagRegistryService } from "./services/tag-registry.service";
import { TagRegistrarService } from "./services/tag-registrar.service";
import { ParserConfigService } from "../config/parser-config.service";

@Module({
  imports: [ConfigModule],
  controllers: [ParserController],
  providers: [
    BBCodeParserService,
    LexerService,
    ASTBuilderService,
    HTMLGeneratorService,
    SanitizerService,
    TagRegistryService,
    TagRegistrarService,
    ParserConfigService,
  ],
  exports: [BBCodeParserService],
})
export class ParserModule {}
