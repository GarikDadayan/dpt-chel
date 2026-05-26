import { Global, Module } from '@nestjs/common';
import { WooCommerceService } from './woocommerce.service';

@Global()
@Module({
  providers: [WooCommerceService],
  exports: [WooCommerceService],
})
export class WooCommerceModule {}
