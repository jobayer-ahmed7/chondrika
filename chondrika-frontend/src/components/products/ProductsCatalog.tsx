"use client";

import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { IProduct } from "@/types/product";
import ProductCard from "./ProductCard";
import ProductFilters, { FilterState } from "./ProductFilters";
import { PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { staggerContainer, staggerItem } from "@/components/motion/variants";
import Reveal from "@/components/motion/Reveal";

interface ProductsCatalogProps {
  initialProducts: IProduct[];
  initialCategory?: string;
}

export default function ProductsCatalog({
  initialProducts,
  initialCategory,
}: ProductsCatalogProps) {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: initialCategory || "all",
    inStockOnly: false,
    sortBy: "default",
  });


  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((product) => {
        // Search filter (name, color, description, combo items)
        if (filters.search.trim()) {
          const query = filters.search.toLowerCase();
          const matchName = product.name?.toLowerCase().includes(query);
          const matchColor = product.colorName?.toLowerCase().includes(query);
          const matchDesc = product.description?.toLowerCase().includes(query);
          const matchCombo = product.comboIncludes?.some((item) =>
            item.toLowerCase().includes(query)
          );

          if (!matchName && !matchColor && !matchDesc && !matchCombo) {
            return false;
          }
        }

        // Category filter
        if (filters.category !== "all" && product.category !== filters.category) {
          return false;
        }

        // In Stock filter
        if (filters.inStockOnly && (!product.isAvailable || product.stock <= 0)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === "price-asc") {
          return a.price - b.price;
        }
        if (filters.sortBy === "price-desc") {
          return b.price - a.price;
        }
        if (filters.sortBy === "newest") {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        }
        return 0;
      });
  }, [initialProducts, filters]);

  return (
    <div className="space-y-8">
      {/* Filters Bar with Reveal */}
      <Reveal distance={12}>
        <ProductFilters
          filters={filters}
          onFilterChange={setFilters}
          totalCount={initialProducts.length}
          filteredCount={filteredProducts.length}
        />
      </Reveal>

      {/* Products Grid with Animated Transitions */}
      {filteredProducts.length > 0 ? (
        <motion.div
          key={`${filters.category}-${filters.sortBy}-${filters.inStockOnly}`}
          variants={staggerContainer(0.05, 0.02)}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
        >
          {filteredProducts.map((product) => (
            <motion.div
              key={product._id || product.name}
              variants={staggerItem}
              layout
              transition={{ duration: 0.3 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        /* Empty State */
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/10 text-secondary mb-4">
            <PackageOpen className="h-8 w-8" />
          </div>
          <h3 className="font-sans text-lg font-semibold text-foreground mb-1">
            কোন কম্বো পাওয়া যায়নি
          </h3>
          <p className="max-w-md text-xs sm:text-sm text-muted-foreground mb-6">
            আপনার নির্বাচিত ফিল্টারের সাথে কোনো শাড়ি কম্বো মিলছে না। ফিল্টার পরিবর্তন করে পুনরায় চেষ্টা করুন।
          </p>
          <Button
            variant="outline"
            onClick={() =>
              setFilters({
                search: "",
                category: "all",
                inStockOnly: false,
                sortBy: "default",
              })
            }
            className="rounded-xl cursor-pointer active:scale-97"
          >
            সব ফিল্টার রিসেট করুন
          </Button>
        </motion.div>
      )}
    </div>
  );
}
