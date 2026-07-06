import "reflect-metadata";
import { Controller, Get, Injectable, Module, Param, Query } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import * as fs from "fs";
import * as path from "path";

type CatalogData = {
  topCategories: any[];
  products: any[];
  brands: string[];
  site: Record<string, string>;
};

@Injectable()
class CatalogService {
  private readonly data: CatalogData;

  constructor() {
    const filePath = path.resolve(
      process.cwd(),
      "..",
      "..",
      "packages",
      "data",
      "catalog.generated.json"
    );
    this.data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  }

  getSite() {
    return this.data.site;
  }

  getCatalog(query: Record<string, string>) {
    let products = [...this.data.products];

    if (query.category) {
      products = products.filter((item) => item.topCategory === query.category);
    }
    if (query.subcategory) {
      products = products.filter((item) => item.subcategory === query.subcategory);
    }
    if (query.brand) {
      products = products.filter((item) => item.brand === query.brand);
    }
    if (query.availability === "in-stock") {
      products = products.filter((item) => item.stockStatus === "in-stock");
    }
    if (query.availability === "preorder") {
      products = products.filter((item) => item.stockStatus === "preorder");
    }
    if (query.search) {
      const search = query.search.toLowerCase();
      products = products.filter((item) =>
        [item.name, item.sku, item.brand, item.description, item.subcategory]
          .join(" ")
          .toLowerCase()
          .includes(search)
      );
    }

    if (query.sort === "price-asc") {
      products.sort((a, b) => a.priceMin - b.priceMin);
    } else if (query.sort === "price-desc") {
      products.sort((a, b) => b.priceMin - a.priceMin);
    } else if (query.sort === "name") {
      products.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    }

    const page = Math.max(1, Number(query.page || 1));
    const pageSize = Math.max(1, Number(query.pageSize || 24));
    const start = (page - 1) * pageSize;
    const paged = products.slice(start, start + pageSize);

    return {
      site: this.data.site,
      topCategories: this.data.topCategories,
      brands: this.data.brands,
      products: paged,
      total: products.length,
      page,
      pageSize,
      pageCount: Math.max(1, Math.ceil(products.length / pageSize)),
    };
  }

  getProduct(slug: string) {
    return this.data.products.find((item) => item.slug === slug) ?? null;
  }
}

@Controller("api")
class AppController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get("health")
  health() {
    return { ok: true, service: "dpt-chel-api" };
  }

  @Get("site")
  site() {
    return this.catalogService.getSite();
  }

  @Get("catalog")
  catalog(@Query() query: Record<string, string>) {
    return this.catalogService.getCatalog(query);
  }

  @Get("products/:slug")
  product(@Param("slug") slug: string) {
    return this.catalogService.getProduct(slug);
  }
}

@Module({
  controllers: [AppController],
  providers: [CatalogService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(4000, "0.0.0.0");
}

bootstrap();
