import { ConfigService } from '@nestjs/config';
import { CreateProductDto } from '../products/dto/create-product.dto';
export declare class WooCommerceService {
    private readonly configService;
    private readonly logger;
    private readonly api;
    private categoryCache;
    constructor(configService: ConfigService);
    testConnection(): Promise<{
        success: boolean;
        count: number;
    }>;
    getOrCreateCategory(name: string): Promise<number>;
    createProduct(data: any): Promise<any>;
    createVariation(productId: number, data: any): Promise<any>;
    bulkImport(products: CreateProductDto[]): Promise<{
        results: Array<{
            name: string;
            success: boolean;
            productId?: number;
            error?: string;
        }>;
    }>;
}
