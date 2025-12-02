import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Star } from "lucide-react"

interface BotCardProps {
  id: string
  name: string
  description: string
  icon_url?: string
  category_name: string
  average_rating: number
  total_reviews: number
}

export function BotCard({
  id,
  name,
  description,
  icon_url,
  category_name,
  average_rating,
  total_reviews,
}: BotCardProps) {
  return (
    <Link href={`/bots/${id}`}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="line-clamp-1">{name}</CardTitle>
              <CardDescription className="text-xs mt-1">{category_name}</CardDescription>
            </div>
            {icon_url && (
              <img
                src={icon_url || "/placeholder.svg"}
                alt={name}
                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
              />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{average_rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">({total_reviews})</span>
            </div>
            <Badge variant="secondary" className="text-xs">
              {total_reviews > 0 ? "Popular" : "New"}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
