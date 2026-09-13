"use client";

import { useState, useMemo, useRef } from "react";
import { motion } from "motion/react";
import { IProduct } from "@/types/product";
import ProductCard from "./ProductCard";
import ProductFilters, { FilterState } from "./ProductFilters";
import { PackageOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { staggerContainer, staggerItem } from "@/components/motion/variants";
import Reveal from "@/components/motion/Reveal";
import { toBengaliNumber } from "@/lib/utils";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";

const ITEMS_PER_PAGE = 12;

interface ProductsCatalogProps {
  initialProducts: IProduct[];
  initialCategory?: string;
}

export default function ProductsCatalog({
  initialProducts,
  initialCategory,
}: ProductsCatalogProps) {
  const catalogTopRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: initialCategory || "all",
    inStockOnly: false,
    sortBy: "default",
  });

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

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
        const orderA = a.sortOrder ?? 0;
        const orderB = b.sortOrder ?? 0;
        if (orderA !== orderB) return orderA - orderB;
        return 0;
      });
  }, [initialProducts, filters]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  // Paginated slice for current page
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      catalogTopRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const getPaginationRange = (current: number, total: number) => {
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    if (current <= 3) {
      return [1, 2, 3, 4, "...", total];
    }
    if (current >= total - 2) {
      return [1, "...", total - 3, total - 2, total - 1, total];
    }
    return [1, "...", current - 1, current, current + 1, "...", total];
  };

  return (
    <div ref={catalogTopRef} className="space-y-8 scroll-mt-24">
      {/* Filters Bar with Reveal */}
      <Reveal distance={12}>
        <ProductFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          totalCount={initialProducts.length}
          filteredCount={filteredProducts.length}
        />
      </Reveal>

      {/* Products Grid with Animated Transitions */}
      {paginatedProducts.length > 0 ? (
        <>
          <motion.div
            key={`${filters.category}-${filters.sortBy}-${filters.inStockOnly}-p${currentPage}`}
            variants={staggerContainer(0.04, 0.02)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5"
          >
            {paginatedProducts.map((product) => (
              <motion.div
                key={product._id || product.name}
                variants={staggerItem}
                layout
                transition={{ duration: 0.25 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination Controls & Summary Bar */}
          {totalPages > 1 && (
            <Reveal distance={10}>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-border/60">
                {/* Bengali Result Range Summary */}
                <p className="text-xs text-muted-foreground order-2 sm:order-1 text-center sm:text-left">
                  মোট <strong className="text-foreground">{toBengaliNumber(filteredProducts.length)}</strong> টি কম্বোর মধ্যে{" "}
                  <strong className="text-foreground">
                    {toBengaliNumber((currentPage - 1) * ITEMS_PER_PAGE + 1)}–
                    {toBengaliNumber(Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length))}
                  </strong>{" "}
                  টি প্রদর্শিত হচ্ছে (পৃষ্ঠা {toBengaliNumber(currentPage)}/{toBengaliNumber(totalPages)})
                </p>

                {/* Pagination Buttons */}
                <div className="order-1 sm:order-2">
                  <Pagination>
                    <PaginationContent className="flex-wrap gap-1 justify-center">
                      <PaginationItem>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage <= 1}
                          className="h-9 px-2.5 sm:px-3 text-xs gap-1 rounded-xl cursor-pointer disabled:opacity-35"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">পূর্ববর্তী</span>
                        </Button>
                      </PaginationItem>

                      {getPaginationRange(currentPage, totalPages).map((page, idx) => {
                        if (page === "...") {
                          return (
                            <PaginationItem key={`ellipsis-${idx}`}>
                              <PaginationEllipsis className="text-muted-foreground" />
                            </PaginationItem>
                          );
                        }
                        const pageNum = page as number;
                        const isActive = pageNum === currentPage;
                        return (
                          <PaginationItem key={pageNum}>
                            <Button
                              variant={isActive ? "default" : "outline"}
                              size="sm"
                              onClick={() => handlePageChange(pageNum)}
                              className={`h-9 min-w-9 px-2.5 text-xs rounded-xl cursor-pointer transition-all ${
                                isActive
                                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                                  : "text-foreground hover:bg-muted"
                              }`}
                            >
                              {toBengaliNumber(pageNum)}
                            </Button>
                          </PaginationItem>
                        );
                      })}

                      <PaginationItem>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage >= totalPages}
                          className="h-9 px-2.5 sm:px-3 text-xs gap-1 rounded-xl cursor-pointer disabled:opacity-35"
                        >
                          <span className="hidden sm:inline">পরবর্তী</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            </Reveal>
          )}
        </>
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
              handleFilterChange({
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

