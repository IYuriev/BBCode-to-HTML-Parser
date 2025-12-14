import { Injectable, OnModuleInit } from "@nestjs/common";
import { TagRegistryService } from "./tag-registry.service";
import { SimpleTagHandler } from "../handlers/simple-tag.handler";
import { UrlTagHandler } from "../handlers/url-tag.handler";
import { ImgTagHandler } from "../handlers/img-tag.handler";
import { CodeTagHandler } from "../handlers/code-tag.handler";
import { ColorTagHandler } from "../handlers/color-tag.handler";
import { SizeTagHandler } from "../handlers/size-tag.handler";
import { ListTagHandler } from "../handlers/list-tag.handler";

@Injectable()
export class TagRegistrarService implements OnModuleInit {
  constructor(private tagRegistry: TagRegistryService) {}

  onModuleInit() {
    this.registerAllTags();
  }

  private registerAllTags() {
    this.tagRegistry.registerTag({
      name: "b",
      handler: new SimpleTagHandler("strong"),
    });

    this.tagRegistry.registerTag({
      name: "i",
      handler: new SimpleTagHandler("em"),
    });

    this.tagRegistry.registerTag({
      name: "u",
      handler: new SimpleTagHandler("u"),
    });

    this.tagRegistry.registerTag({
      name: "s",
      handler: new SimpleTagHandler("del"),
    });

    this.tagRegistry.registerTag({
      name: "url",
      handler: new UrlTagHandler(),
      allowedAttributes: ["value"],
    });

    this.tagRegistry.registerTag({
      name: "img",
      handler: new ImgTagHandler(),
      allowedAttributes: ["value", "width", "height", "alt"],
    });

    this.tagRegistry.registerTag({
      name: "code",
      handler: new CodeTagHandler(),
      allowedAttributes: ["value"],
    });

    this.tagRegistry.registerTag({
      name: "quote",
      handler: new SimpleTagHandler("blockquote"),
      allowedAttributes: ["value"],
    });

    this.tagRegistry.registerTag({
      name: "color",
      handler: new ColorTagHandler(),
      allowedAttributes: ["value"],
      requiredAttributes: ["value"],
    });

    this.tagRegistry.registerTag({
      name: "size",
      handler: new SizeTagHandler(),
      allowedAttributes: ["value"],
      requiredAttributes: ["value"],
    });

    this.tagRegistry.registerTag({
      name: "list",
      handler: new ListTagHandler(),
      allowedAttributes: ["value"],
    });

    this.tagRegistry.registerTag({
      name: "*",
      handler: new SimpleTagHandler("li"),
    });
  }
}
