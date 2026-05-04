export type HeaderTheme = 'default' | 'dark'

const DARK_ROUTES = [/^\/items\/.+/]

export function useHeaderTheme() {
  const route = useRoute()
  return computed<HeaderTheme>(() =>
    DARK_ROUTES.some(re => re.test(route.path)) ? 'dark' : 'default',
  )
}
