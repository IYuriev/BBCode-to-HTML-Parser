import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ParserModule } from "./parser/parser.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    ParserModule,
  ],
})
export class AppModule {}
