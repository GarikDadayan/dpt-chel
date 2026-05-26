import { ConfigService } from '@nestjs/config';
import { CreateProductDto } from '../products/dto/create-product.dto';
export declare class WooCommerceService {
    private readonly configService;
    private readonly logger;
    private readonly api;
    private categoryCache;
    private readonly cnyRate;
    constructor(configService: ConfigService);
    testConnection(): Promise<{
        success: boolean;
        count: number;
    }>;
    getOrCreateCategory(name: string): Promise<number>;
    createProduct(data: any): Promise<any>;
    createVariation(productId: number, data: any): Promise<any>;
    private toRubString;
    private withPriceCnyMeta;
    bulkImport(products: CreateProductDto[]): Promise<{
        results: Array<{
            name: string;
            success: boolean;
            productId?: number;
            error?: string;
        }>;
    }>;
}
