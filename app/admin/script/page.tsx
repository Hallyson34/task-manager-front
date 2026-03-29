import { notFound } from "next/navigation";
import { shopcarImportAllowed } from "@/lib/admin/shopcar-import-flags";
import ShopcarImportClient from "./ShopcarImportClient";

export default function AdminScriptPage() {
  if (!shopcarImportAllowed()) notFound();
  return <ShopcarImportClient />;
}
