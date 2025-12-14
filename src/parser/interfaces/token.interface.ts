export enum TokenType {
  TEXT = "TEXT",
  OPENING_TAG = "OPENING_TAG",
  CLOSING_TAG = "CLOSING_TAG",
  SELF_CLOSING_TAG = "SELF_CLOSING_TAG",
}

export interface Token {
  type: TokenType;
  value: string;
  attributes: Record<string, string>;
  position: number;
  raw: string;
}
