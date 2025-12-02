"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, X } from "lucide-react"

interface SearchFiltersProps {
  categories: Array<{ id: string; name: string }>
  onSearch: (query: string) => void
  onCategoryChange: (categoryId: string | null) => void
  onSortChange: (sort: string) => void
  searchQuery: string
  selectedCategory: string | null
  selectedSort: string
}

export function SearchFilters({
  categories,
  onSearch,
  onCategoryChange,
  onSortChange,
  searchQuery,
  selectedCategory,
  selectedSort,
}: SearchFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search bots by name or function..."
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Select
          value={selectedCategory || "all"}
          onValueChange={(value) => onCategoryChange(value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedSort} onValueChange={onSortChange}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Sort by..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="name">Name (A-Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {(searchQuery || selectedCategory) && (
        <div className="flex flex-wrap gap-2">
          {searchQuery && (
            <Button variant="outline" size="sm" onClick={() => onSearch("")} className="gap-1">
              {searchQuery}
              <X className="w-3 h-3" />
            </Button>
          )}
          {selectedCategory && (
            <Button variant="outline" size="sm" onClick={() => onCategoryChange(null)} className="gap-1">
              Category
              <X className="w-3 h-3" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
