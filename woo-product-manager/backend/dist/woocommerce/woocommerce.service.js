"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WooCommerceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WooCommerceService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const WooCommerceRestApi = require('@woocommerce/woocommerce-rest-api').default;
let WooCommerceService = WooCommerceService_1 = class WooCommerceService {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(WooCommerceService_1.name);
        this.categoryCache = new Map();
        this.cnyRate = 12;
        this.api = new WooCommerceRestApi({
            url: this.configService.get('WOO_URL'),
            consumerKey: this.configService.get('WOO_CONSUMER_KEY'),
            consumerSecret: this.configService.get('WOO_CONSUMER_SECRET'),
            version: this.configService.get('WOO_VERSION', 'wc/v3'),
        });
    }
    async testConnection() {
        try {
            const response = await this.api.get('products', { per_page: 1 });
            const total = parseInt(response.headers['x-wp-total'] || '0', 10);
            return { success: true, count: total };
        }
        catch (error) {
            this.logger.error('WooCommerce connection test failed', error.message);
            throw error;
        }
    }
    async getOrCreateCategory(name) {
        if (this.categoryCache.has(name)) {
            return this.categoryCache.get(name);
        }
        try {
            const searchResponse = await this.api.get('products/categories', {
                search: name,
                per_page: 100,
            });
            const existing = searchResponse.data.find((cat) => cat.name.toLowerCase() === name.toLowerCase());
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
        }
        catch (error) {
            this.logger.error(`Failed to get/create category "${name}"`, error.message);
            throw error;
        }
    }
    async createProduct(data) {
        try {
            const response = await this.api.post('products', data);
            this.logger.log(`Created product: "${response.data.name}" (ID: ${response.data.id})`);
            return response.data;
        }
        catch (error) {
            this.logger.error('Failed to create product', error.response?.data || error.message);
            throw error;
        }
    }
    async createVariation(productId, data) {
        try {
            const response = await this.api.post(`products/${productId}/variations`, data);
            this.logger.log(`Created variation for product ID: ${productId}`);
            return response.data;
        }
        catch (error) {
            this.logger.error(`Failed to create variation for product ${productId}`, error.response?.data || error.message);
            throw error;
        }
    }
    toRubString(priceCny, fallbackRub) {
        if (priceCny && priceCny.trim() !== '') {
            const rubValue = Math.round(parseFloat(priceCny) * this.cnyRate);
            return String(rubValue);
        }
        if (fallbackRub && fallbackRub.trim() !== '') {
            return fallbackRub;
        }
        return undefined;
    }
    withPriceCnyMeta(metaData = [], priceCny) {
        if (!priceCny || priceCny.trim() === '') {
            return metaData;
        }
        const filtered = metaData.filter((item) => item.key !== '_price_cny');
        return [...filtered, { key: '_price_cny', value: priceCny }];
    }
    async bulkImport(products) {
        const results = [];
        for (const product of products) {
            try {
                this.logger.log(`Processing product: "${product.name}"`);
                const categoryIds = [];
                if (product.categories && product.categories.length > 0) {
                    for (const cat of product.categories) {
                        const catId = await this.getOrCreateCategory(cat.name);
                        categoryIds.push({ id: catId });
                    }
                }
                const productData = {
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
                const productRegularPrice = this.toRubString(product.price_cny, product.regular_price);
                if (productRegularPrice) {
                    productData.regular_price = productRegularPrice;
                }
                const productMetaData = this.withPriceCnyMeta([], product.price_cny);
                if (productMetaData.length > 0) {
                    productData.meta_data = productMetaData;
                }
                const createdProduct = await this.createProduct(productData);
                for (const variation of product.variations) {
                    const variationRegularPrice = this.toRubString(variation.price_cny, variation.regular_price || product.regular_price);
                    const variationData = {
                        attributes: variation.attributes,
                    };
                    if (variationRegularPrice) {
                        variationData.regular_price = variationRegularPrice;
                    }
                    if (variation.sku) {
                        variationData.sku = variation.sku;
                    }
                    const variationMetaData = this.withPriceCnyMeta(variation.meta_data || [], variation.price_cny);
                    if (variationMetaData.length > 0) {
                        variationData.meta_data = variationMetaData;
                    }
                    await this.createVariation(createdProduct.id, variationData);
                }
                this.logger.log(`Successfully imported "${product.name}" with ${product.variations.length} variations`);
                results.push({
                    name: product.name,
                    success: true,
                    productId: createdProduct.id,
                });
            }
            catch (error) {
                const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
                this.logger.error(`Failed to import product "${product.name}": ${errorMessage}`);
                results.push({
                    name: product.name,
                    success: false,
                    error: errorMessage,
                });
            }
        }
        const successCount = results.filter((r) => r.success).length;
        this.logger.log(`Bulk import complete: ${successCount}/${results.length} products imported successfully`);
        return { results };
    }
};
exports.WooCommerceService = WooCommerceService;
exports.WooCommerceService = WooCommerceService = WooCommerceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], WooCommerceService);
//# sourceMappingURL=woocommerce.service.js.map