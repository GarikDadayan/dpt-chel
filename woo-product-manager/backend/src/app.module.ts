import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { WooCommerceModule } from './woocommerce/woocommerce.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    WooCommerceModule,
    ProductsModule,
  ],
})
export class AppModule {}
