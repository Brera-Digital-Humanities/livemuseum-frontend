// Best-effort lucide icon for an Italian category label (from the API's
// localized category name). Falls back to a generic pin.
const CATEGORY_ICONS: Record<string, string> = {
  'museo': 'lucide:landmark',
  'chiesa': 'lucide:church',
  'monumento': 'lucide:landmark',
  'palazzo': 'lucide:building-2',
  'castello': 'lucide:castle',
  'teatro': 'lucide:drama',
  'parco': 'lucide:trees',
  'biblioteca': 'lucide:library-big',
  'piazza': 'lucide:map-pin',
  'galleria': 'lucide:image',
  'sito storico': 'lucide:landmark',
  'archeologico': 'lucide:pickaxe',
}

export function categoryIconFor(category?: string): string {
  return CATEGORY_ICONS[category?.toLowerCase() ?? ''] ?? 'lucide:map-pin'
}
