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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ProductsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const woocommerce_service_1 = require("../woocommerce/woocommerce.service");
const create_product_dto_1 = require("./dto/create-product.dto");
let ProductsController = ProductsController_1 = class ProductsController {
    constructor(wooCommerceService) {
        this.wooCommerceService = wooCommerceService;
        this.logger = new common_1.Logger(ProductsController_1.name);
    }
    async bulkImport(importDto) {
        this.logger.log(`Bulk import request received: ${importDto.products.length} products`);
        return this.wooCommerceService.bulkImport(importDto.products);
    }
    async createSingle(productDto) {
        this.logger.log(`Single product import: "${productDto.name}"`);
        return this.wooCommerceService.bulkImport([productDto]);
    }
    async testConnection() {
        this.logger.log('Testing WooCommerce connection');
        try {
            const result = await this.wooCommerceService.testConnection();
            return {
                status: 'ok',
                message: `Connected to WooCommerce. Total products: ${result.count}`,
                ...result,
            };
        }
        catch (error) {
            return {
                status: 'error',
                message: error.message || 'Failed to connect to WooCommerce',
            };
        }
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, common_1.Post)('import'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.ImportDto]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "bulkImport", null);
__decorate([
    (0, common_1.Post)('single'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_product_dto_1.CreateProductDto]),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "createSingle", null);
__decorate([
    (0, common_1.Get)('test'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProductsController.prototype, "testConnection", null);
exports.ProductsController = ProductsController = ProductsController_1 = __decorate([
    (0, common_1.Controller)('products'),
    __metadata("design:paramtypes", [woocommerce_service_1.WooCommerceService])
], ProductsController);
//# sourceMappingURL=products.controller.js.map