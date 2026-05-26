import { Body, Controller, Get, Logger, Post } from '@nestjs/common';
import { WooCommerceService } from '../woocommerce/woocommerce.service';
import { CreateProductDto, ImportDto } from './dto/create-product.dto';

@Controller('products')
export class ProductsController {
  private readonly logger = new Logger(ProductsController.name);

  constructor(private readonly wooCommerceService: WooCommerceService) {}

  @Post('import')
  async bulkImport(@Body() importDto: ImportDto) {
    this.logger.log(
      `Bulk import request received: ${importDto.products.length} products`,
    );
    return this.wooCommerceService.bulkImport(importDto.products);
  }

  @Post('single')
  async createSingle(@Body() productDto: CreateProductDto) {
    this.logger.log(`Single product import: "${productDto.name}"`);
    return this.wooCommerceService.bulkImport([productDto]);
  }

  @Get('test')
  async testConnection() {
    this.logger.log('Testing WooCommerce connection');
    try {
      const result = await this.wooCommerceService.testConnection();
      return {
        status: 'ok',
        message: `Connected to WooCommerce. Total products: ${result.count}`,
        ...result,
      };
    } catch (error) {
      return {
        status: 'error',
        message: error.message || 'Failed to connect to WooCommerce',
      };
    }
  }
}
