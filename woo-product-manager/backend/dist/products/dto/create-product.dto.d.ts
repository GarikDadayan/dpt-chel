export declare class AttributeOptionDto {
    name: string;
    option: string;
}
export declare class MetaDataDto {
    key: string;
    value: string;
}
export declare class ProductAttributeDto {
    name: string;
    variation?: boolean;
    options: string[];
}
export declare class CategoryDto {
    name: string;
}
export declare class VariationDto {
    regular_price?: string;
    price_cny?: string;
    attributes: AttributeOptionDto[];
    sku?: string;
    meta_data?: MetaDataDto[];
}
export declare class CreateProductDto {
    name: string;
    type?: string;
    regular_price?: string;
    price_cny?: string;
    short_description?: string;
    description?: string;
    categories?: CategoryDto[];
    attributes?: ProductAttributeDto[];
    variations: VariationDto[];
}
export declare class ImportDto {
    products: CreateProductDto[];
}
