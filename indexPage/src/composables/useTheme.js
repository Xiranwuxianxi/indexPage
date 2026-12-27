import { onMounted, ref } from 'vue'

const STORAGE_KEY = 'xiran-theme'

const applyTheme = (isDark) => {
  const html = document.documentElement
  const themeMeta = document.querySelector('meta[name="theme-color"]')

  if (isDark) {
    html.classList.add('dark')
    html.style.colorScheme = 'dark'
    if (themeMeta) {
      themeMeta.setAttribute('content', '#101b2c')
    }
  } else {
    html.classList.remove('dark')
    html.style.colorScheme = 'light'
    if (themeMeta) {
      themeMeta.setAttribute('content', '#f5f8fc')
    }
  }
}

const getInitialTheme = () => {
  if (typeof window === 'undefined') {
    return false
  }

  const stored = localStorage.getItem(STORAGE_KEY)

  if (stored) {
    return stored === 'dark'
  }

  return false
}

export const useTheme = () => {
  const isDark = ref(getInitialTheme())

  const toggleTheme = () => {
    isDark.value = !isDark.value
    applyTheme(isDark.value)
    localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
  }

  onMounted(() => {
    applyTheme(isDark.value)
  })

  return {
    isDark,
    toggleTheme,
  }
}
