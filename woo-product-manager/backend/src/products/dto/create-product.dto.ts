import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class AttributeOptionDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  option: string;
}

export class MetaDataDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}

export class ProductAttributeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  variation?: boolean;

  @IsArray()
  @IsString({ each: true })
  options: string[];
}

export class CategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class VariationDto {
  @IsOptional()
  @IsNumberString()
  regular_price?: string;

  @IsOptional()
  @IsNumberString()
  price_cny?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttributeOptionDto)
  attributes: AttributeOptionDto[];

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MetaDataDto)
  meta_data?: MetaDataDto[];
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsOptional()
  @IsNumberString()
  regular_price?: string;

  @IsOptional()
  @IsNumberString()
  price_cny?: string;

  @IsString()
  @IsOptional()
  short_description?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryDto)
  categories?: CategoryDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductAttributeDto)
  attributes?: ProductAttributeDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariationDto)
  variations: VariationDto[];
}

export class ImportDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateProductDto)
  products: CreateProductDto[];
}
