import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  cleanup()
  globalThis.sessionStorage?.clear() // not present in node-environment tests
  vi.unstubAllGlobals()
})
