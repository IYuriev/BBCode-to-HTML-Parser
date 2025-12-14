import { IsString, IsNotEmpty } from "class-validator";

export class ParseRequestDto {
  @IsString()
  @IsNotEmpty()
  input: string;
}
