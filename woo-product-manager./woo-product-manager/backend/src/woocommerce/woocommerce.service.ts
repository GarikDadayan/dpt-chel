import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateProductDto } from '../products/dto/create-product.dto';

const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;

@Injectable()
export class WooCommerceService {
  private readonly logger = new Logger(WooCommerceService.name);
  private readonly api: any;
  private categoryCache: Map<string, number> = new Map();

  constructor(private readonly configService: ConfigService) {
    this.api = new WooCommerceRestApi({
      url: this.configService.get<string>('WOO_URL'),
      consumerKey: this.configService.get<string>('WOO_CONSUMER_KEY'),
      consumerSecret: this.configService.get<string>('WOO_CONSUMER_SECRET'),
      version: this.configService.get<string>('WOO_VERSION', 'wc/v3'),
    });
  }

  async testConnection(): Promise<{ success: boolean; count: number }> {
    try {
      const response = await this.api.get('products', { per_page: 1 });
      const total = parseInt(response.headers['x-wp-total'] || '0', 10);
      return { success: true, count: total };
    } catch (error) {
      this.logger.error('WooCommerce connection test failed', error.message);
      throw error;
    }
  }

  async getOrCreateCategory(name: string): Promise<number> {
    if (this.categoryCache.has(name)) {
      return this.categoryCache.get(name);
    }

    try {
      const searchResponse = await this.api.get('products/categories', {
        search: name,
        per_page: 100,
      });

      const existing = searchResponse.data.find(
        (cat: any) => cat.name.toLowerCase() === name.toLowerCase(),
      );

      if (existing) {
        this.categoryCache.set(name, existing.id);
        this.logger.log(`Found existing category: "${name}" (ID: ${existing.id})`);
        return existing.id;
      }

      const createResponse = await this.api.post('products/categories', { name });
      const newId = createResponse.data.id;
      this.categoryCache.set(name, newId);
      this.logger.log(`Created new category: "${name}" (ID: ${newId})`);
      return newId;
    } catch (error) {
      this.logger.error(`Failed to get/create category "${name}"`, error.message);
      throw error;
    }
  }

  async createProduct(data: any): Promise<any> {
    try {
      const response = await this.api.post('products', data);
      this.logger.log(`Created product: "${response.data.name}" (ID: ${response.data.id})`);
      return response.data;
    } catch (error) {
      this.logger.error('Failed to create product', error.response?.data || error.message);
      throw error;
    }
  }

  async createVariation(productId: number, data: any): Promise<any> {
    try {
      const response = await this.api.post(`products/${productId}/variations`, data);
      this.logger.log(`Created variation for product ID: ${productId}`);
      return response.data;
    } catch (error) {
      this.logger.error(
        `Failed to create variation for product ${productId}`,
        error.response?.data || error.message,
      );
      throw error;
    }
  }

  async bulkImport(
    products: CreateProductDto[],
  ): Promise<{ results: Array<{ name: string; success: boolean; productId?: number; error?: string }> }> {
    const results: Array<{
      name: string;
      success: boolean;
      productId?: number;
      error?: string;
    }> = [];

    for (const product of products) {
      try {
        this.logger.log(`Processing product: "${product.name}"`);

        // Resolve categories by name → id
        const categoryIds: { id: number }[] = [];
        if (product.categories && product.categories.length > 0) {
          for (const cat of product.categories) {
            const catId = await this.getOrCreateCategory(cat.name);
            categoryIds.push({ id: catId });
          }
        }

        // Build product payload (without variations — they are created separately)
        const productData: any = {
          name: product.name,
          type: product.type || 'variable',
          description: product.description || '',
          short_description: product.short_description || '',
          categories: categoryIds,
          attributes: (product.attributes || []).map((attr) => ({
            name: attr.name,
            visible: true,
            variation: attr.variation !== false,
            options: attr.options,
          })),
        };

        if (product.regular_price) {
          productData.regular_price = product.regular_price;
        }

        // Create the product
        const createdProduct = await this.createProduct(productData);

        // Create each variation sequentially
        for (const variation of product.variations) {
          const variationData: any = {
            regular_price: variation.regular_price,
            attributes: variation.attributes,
          };

          if (variation.sku) {
            variationData.sku = variation.sku;
          }

          if (variation.meta_data && variation.meta_data.length > 0) {
            variationData.meta_data = variation.meta_data;
          }

          await this.createVariation(createdProduct.id, variationData);
        }

        this.logger.log(
          `Successfully imported "${product.name}" with ${product.variations.length} variations`,
        );

        results.push({
          name: product.name,
          success: true,
          productId: createdProduct.id,
        });
      } catch (error) {
        const errorMessage =
          error.response?.data?.message || error.message || 'Unknown error';
        this.logger.error(`Failed to import product "${product.name}": ${errorMessage}`);

        results.push({
          name: product.name,
          success: false,
          error: errorMessage,
        });
      }
    }

    const successCount = results.filter((r) => r.success).length;
    this.logger.log(
      `Bulk import complete: ${successCount}/${results.length} products imported successfully`,
    );

    return { results };
  }
}
