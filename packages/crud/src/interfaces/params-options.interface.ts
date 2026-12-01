import { ParamOptionType } from '@ihelpee/crud-request';

// mesmo tipo de `@nestjs/swagger/dist/types/swagger-enum.type` (deep import não exportado no Swagger 12)
type SwaggerEnumType = string[] | number[] | boolean[] | (string | number | boolean)[] | Record<number, string>;

export interface ParamsOptions {
  [key: string]: ParamOption;
}

export interface ParamOption {
  field?: string;
  type?: ParamOptionType;
  enum?: SwaggerEnumType;
  primary?: boolean;
  disabled?: boolean;
}
