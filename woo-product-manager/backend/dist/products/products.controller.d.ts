import { WooCommerceService } from '../woocommerce/woocommerce.service';
import { CreateProductDto, ImportDto } from './dto/create-product.dto';
export declare class ProductsController {
    private readonly wooCommerceService;
    private readonly logger;
    constructor(wooCommerceService: WooCommerceService);
    bulkImport(importDto: ImportDto): Promise<{
        results: Array<{
            name: string;
            success: boolean;
            productId?: number;
            error?: string;
        }>;
    }>;
    createSingle(productDto: CreateProductDto): Promise<{
        results: Array<{
            name: string;
            success: boolean;
            productId?: number;
            error?: string;
        }>;
    }>;
    testConnection(): Promise<{
        success: boolean;
        count: number;
        status: string;
        message: string;
    } | {
        status: string;
        message: any;
    }>;
}
