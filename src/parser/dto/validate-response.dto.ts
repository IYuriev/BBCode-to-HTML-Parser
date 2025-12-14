import { AnyASTNode } from "../interfaces/ast.interface";

export class ValidateResponseDto {
  valid: boolean;
  errors: string[];
  ast: AnyASTNode;
}
