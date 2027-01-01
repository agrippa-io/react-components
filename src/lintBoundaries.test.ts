import { describe, expect, it, vi } from 'vitest'
import { ESLint } from 'eslint'
import path from 'path'

const root = path.resolve(__dirname, '..')
const eslint = new ESLint({ cwd: root })

const lint = async (file: string, code: string) => {
  const [result] = await eslint.lintText(code, { filePath: path.join(root, file) })
  return result.messages.filter((m) => m.ruleId?.includes('no-restricted-imports'))
}

// Each case runs ESLint: allow for a busy machine.
vi.setConfig({ testTimeout: 30000 })

describe('design system import boundaries (design-system-1 2.3)', () => {
  it.each([
    ['src/components/atoms/A/A.tsx', "import { x } from '../../molecules/M'"],
    ['src/components/molecules/M/M.tsx', "import { x } from '../../organisms/O'"],
    ['src/components/organisms/O/O.tsx', "import { x } from '../../templates/T'"],
    ['src/components/templates/T/T.tsx', "import { x } from '../../../portal'"],
    ['src/components/molecules/M/M.tsx', "import { x } from '../../../tracker/y'"],
    ['src/components/atoms/A/A.tsx', "import { Link } from 'react-router-dom'"],
    ['src/portal/P.tsx', "import { connect } from 'react-redux'"],
    ['src/tracker/T.tsx', "import { useQuery } from '@tanstack/react-query'"],
    ['src/components/organisms/O/O.tsx', "import axios from 'axios'"],
    ['src/components/organisms/O/O.tsx', "import { get } from 'src/api/client'"],
  ])(
    'rejects %s: %s',
    async (file, code) => {
      expect((await lint(file, `${code}\nexport const y = x\n`)).length).toBeGreaterThan(0)
    },
    30_000,
  )

  it.each([
    ['src/components/molecules/M/M.tsx', "import { x } from '../../atoms/A'"],
    ['src/components/organisms/O/O.tsx', "import { x } from '../../molecules/M'"],
    ['src/components/templates/T/T.tsx', "import { x } from '../../organisms/O'"],
    ['src/portal/P.tsx', "import { x } from '../components/atoms/A'"],
    ['src/components/molecules/M/M.story.tsx', "import { x } from '../../organisms/O'"],
  ])(
    'allows %s: %s',
    async (file, code) => {
      expect(await lint(file, `${code}\nexport const y = x\n`)).toEqual([])
    },
    30_000,
  )
})
