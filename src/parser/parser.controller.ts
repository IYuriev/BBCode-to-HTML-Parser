import { Controller, Post, Body, HttpCode, HttpStatus } from "@nestjs/common";
import { BBCodeParserService } from "./services/bbcode-parser.service";
import { ParseRequestDto } from "./dto/parse-request.dto";
import { ParseResponseDto } from "./dto/parse-response.dto";
import { ValidateResponseDto } from "./dto/validate-response.dto";

@Controller("parser")
export class ParserController {
  constructor(private readonly parserService: BBCodeParserService) {}

  @Post("parse")
  parse(@Body() parseRequest: ParseRequestDto): ParseResponseDto {
    const result = this.parserService.parse(parseRequest.input);

    return {
      html: result.html,
      errors: result.errors,
    };
  }

  @Post("validate")
  validate(@Body() parseRequest: ParseRequestDto): ValidateResponseDto {
    const result = this.parserService.validate(parseRequest.input);

    return {
      valid: result.valid,
      errors: result.errors,
      ast: result.ast,
    };
  }
}
