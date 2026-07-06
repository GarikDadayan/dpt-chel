import { Suspense } from "react";
import { getCatalogData } from "../../lib/catalog-data";
import CatalogShell from "../../components/CatalogShell";

export default function CatalogPage() {
  const data = getCatalogData({ pageSize: 5000 });

  return (
    <div className="page-wrap">
      <Suspense fallback={<div className="panel-card">Загружаем каталог...</div>}>
        <CatalogShell initialData={data} />
      </Suspense>
    </div>
  );
}
