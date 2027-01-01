import { createRoot } from 'react-dom/client'
import { DesignThemeProvider } from '../DesignThemeProvider'

// A stand-in for an app's entry: the build test bundles it in development and production.
createRoot(document.body).render(<DesignThemeProvider theme="agrippa">app</DesignThemeProvider>)
