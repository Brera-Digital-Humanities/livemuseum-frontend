export type NavigationTheme = 'dark' | null
export function useNavigationTheme() {
  const theme = useState<NavigationTheme>('navigation-theme', () => null)

  function setTheme(value: NavigationTheme) {
    tryOnMounted(() => {
      theme.value = value
    })
  }

  onBeforeRouteLeave(() => {
    setTheme(null)
  })

  return {
    theme,
    setTheme,
  }
}
