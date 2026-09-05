"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { toBengaliNumber } from "@/lib/utils";

export interface FilterState {
  search: string;
  category: string;
  inStockOnly: boolean;
  sortBy: "default" | "price-asc" | "price-desc" | "newest";
}

interface ProductFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  totalCount: number;
  filteredCount: number;
}

const CATEGORIES = [
  { id: "all", label: "সব কম্বো" },
  { id: "katan-silk", label: "কাতান " },
  { id: "half-silk", label: "হাফ সিল্ক" },
];

export default function ProductFilters({
  filters,
  onFilterChange,
  totalCount,
  filteredCount,
}: ProductFiltersProps) {
  const handleCategoryChange = (category: string) => {
    onFilterChange({ ...filters, category });
  };

  const handleSearchChange = (search: string) => {
    onFilterChange({ ...filters, search });
  };

  const handleStockToggle = () => {
    onFilterChange({ ...filters, inStockOnly: !filters.inStockOnly });
  };

  const handleSortChange = (sortBy: FilterState["sortBy"]) => {
    onFilterChange({ ...filters, sortBy });
  };

  const handleReset = () => {
    onFilterChange({
      search: "",
      category: "all",
      inStockOnly: false,
      sortBy: "default",
    });
  };

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.inStockOnly ||
    filters.sortBy !== "default";

  return (
    <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs">
      {/* Top row: Search and Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder=" বাংলাতে কম্বোর নাম, রং বা বিবরণ দিয়ে খুঁজুন..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 pr-8 h-10 rounded-xl bg-background border-border/80 text-sm focus-visible:ring-secondary"
          />
          {filters.search && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
            সাজান:
          </span>
          <select
            value={filters.sortBy}
            onChange={(e) => handleSortChange(e.target.value as FilterState["sortBy"])}
            className="h-10 rounded-xl border border-border/80 bg-background px-3 py-1 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-secondary/50 cursor-pointer"
          >
            <option value="default">ডিফল্ট সাজানো</option>
            <option value="price-asc">দাম: কম থেকে বেশি</option>
            <option value="price-desc">দাম: বেশি থেকে কম</option>
            <option value="newest">নতুন কালেকশন</option>
          </select>
        </div>
      </div>

      {/* Bottom row: Category Pills & In-Stock filter */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-border/50">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const isSelected = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "bg-muted text-foreground/80 hover:bg-muted/80 hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Availability toggle & Reset */}
        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={handleStockToggle}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition cursor-pointer ${
              filters.inStockOnly
                ? "border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300 font-medium"
                : "border-border/80 bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                filters.inStockOnly ? "bg-emerald-600" : "bg-muted-foreground/50"
              }`}
            />
            শুধু স্টকে আছে
          </button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
            >
              রিসেট
            </Button>
          )}
        </div>
      </div>

      {/* Results summary bar */}
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
        <span>
          মোট <strong className="text-foreground">{toBengaliNumber(filteredCount)}</strong> টি কম্বো পাওয়া গেছে
          {filteredCount !== totalCount && ` (সর্বমোট ${toBengaliNumber(totalCount)} টি থেকে)`}
        </span>
      </div>
    </div>
  );
}
