import { Injectable } from "@nestjs/common";
import * as sanitizeHtml from "sanitize-html";
import {
  ParserConfigService,
  SanitizationLevel,
} from "../../config/parser-config.service";

@Injectable()
export class SanitizerService {
  constructor(private config: ParserConfigService) {}

  sanitize(html: string): string {
    const level = this.config.sanitizationLevel;

    switch (level) {
      case SanitizationLevel.NONE:
        return html;
      case SanitizationLevel.BASIC:
        return this.basicSanitize(html);
      case SanitizationLevel.STRICT:
      default:
        return this.strictSanitize(html);
    }
  }

  private basicSanitize(html: string): string {
    return sanitizeHtml(html, {
      allowedTags: [
        "strong",
        "em",
        "u",
        "del",
        "a",
        "img",
        "pre",
        "code",
        "blockquote",
        "span",
        "ul",
        "ol",
        "li",
      ],
      allowedAttributes: {
        a: ["href"],
        img: ["src", "alt", "width", "height"],
        span: ["style"],
        code: ["class"],
      },
      allowedSchemes: ["http", "https", "ftp", "mailto"],
      allowedSchemesByTag: {
        img: ["http", "https", "data"],
      },
      allowProtocolRelative: false,
    });
  }

  private strictSanitize(html: string): string {
    return sanitizeHtml(html, {
      allowedTags: [
        "strong",
        "em",
        "u",
        "del",
        "a",
        "img",
        "pre",
        "code",
        "blockquote",
        "span",
        "ul",
        "ol",
        "li",
      ],
      allowedAttributes: {
        a: ["href"],
        img: ["src", "alt", "width", "height"],
        span: ["style"],
        code: ["class"],
      },
      allowedSchemes: ["http", "https"],
      allowedSchemesByTag: {
        img: ["http", "https"],
      },
      allowProtocolRelative: false,
      disallowedTagsMode: "escape",
    });
  }

  validateUrl(url: string): boolean {
    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return false;
      }

      const hostname = parsedUrl.hostname;
      if (!hostname || hostname.length > 253) {
        return false;
      }

      const suspiciousPatterns = [
        /<script/i,
        /javascript:/i,
        /vbscript:/i,
        /data:/i,
        /on\w+\s*=/i,
      ];

      return !suspiciousPatterns.some((pattern) => pattern.test(url));
    } catch {
      return false;
    }
  }
}
