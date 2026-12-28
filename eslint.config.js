import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const INEXACT_MATH = [
  'acos',
  'acosh',
  'asin',
  'asinh',
  'atan',
  'atan2',
  'atanh',
  'cbrt',
  'cos',
  'cosh',
  'exp',
  'expm1',
  'hypot',
  'log',
  'log10',
  'log1p',
  'log2',
  'pow',
  'sin',
  'sinh',
  'tan',
  'tanh',
]

const TEXT = '[value=/\\p{L}/u]'
const TEXT_ATTRIBUTES =
  'JSXAttribute[name.name=/^(aria-label|alt|title|placeholder|label)$/]'

const HARDCODED_TEXTS = [
  `JSXText${TEXT}`,
  `${TEXT_ATTRIBUTES} > Literal${TEXT}`,
  `:matches(JSXElement, JSXFragment) > JSXExpressionContainer > Literal${TEXT}`,
  `:matches(JSXElement, JSXFragment) > JSXExpressionContainer > ConditionalExpression > Literal${TEXT}`,
]

const LONGEST_FUNCTION = 45
const LONGEST_COMPONENT = 70
const CLEAR_NUMBERS = [0, 0.5, 1, 2, 3, 100, 1000]

function isNamedStep(node) {
  return (
    node.type === 'FunctionDeclaration' ||
    node.parent.type === 'MethodDefinition' ||
    node.parent.method === true
  )
}

const shortFunctions = {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'integer' }],
    messages: {
      tooLong:
        'This function has {{lines}} lines without its named inner functions, and {{limit}} are allowed. Move its steps into functions named after them.',
    },
  },
  create(context) {
    const [limit] = context.options
    const linesOfNamedSteps = []

    function countLines({ loc }) {
      return context.sourceCode.lines
        .slice(loc.start.line - 1, loc.end.line)
        .filter((line) => line.trim() !== '').length
    }

    return {
      ':function'() {
        linesOfNamedSteps.push(0)
      },
      ':function:exit'(node) {
        const allLines = countLines(node)
        const nestedLines = linesOfNamedSteps.pop()
        const lines = allLines - nestedLines
        if (lines > limit) {
          context.report({ node, messageId: 'tooLong', data: { lines, limit } })
        }
        if (linesOfNamedSteps.length > 0) {
          linesOfNamedSteps.push(
            linesOfNamedSteps.pop() +
              (isNamedStep(node) ? allLines : nestedLines),
          )
        }
      },
    }
  },
}

function isWholeConstant(node) {
  let outer = node.parent
  while (['BinaryExpression', 'UnaryExpression'].includes(outer.type)) {
    outer = outer.parent
  }
  return (
    outer.type === 'VariableDeclarator' &&
    ['Program', 'ExportNamedDeclaration'].includes(outer.parent.parent.type)
  )
}

const namedNumbers = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      unnamed: 'Give {{number}} a name that says what it means here.',
    },
  },
  create(context) {
    return {
      ':matches(BinaryExpression, BinaryExpression > UnaryExpression) > Literal'(
        node,
      ) {
        if (
          typeof node.value === 'number' &&
          !CLEAR_NUMBERS.includes(node.value) &&
          !isWholeConstant(node)
        ) {
          context.report({
            node,
            messageId: 'unnamed',
            data: { number: node.raw },
          })
        }
      },
    }
  },
}

function forbidImports(folder, patterns) {
  return {
    files: [`src/${folder}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': ['error', { patterns }],
    },
  }
}

function forbidFolders(folders, message, allowTypeImports = false) {
  return {
    group: folders.flatMap((folder) => [`**/${folder}`, `**/${folder}/**`]),
    message,
    allowTypeImports,
  }
}

export default defineConfig([
  globalIgnores(['dist', 'test-results']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      eslintConfigPrettier,
    ],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['**/*.test.ts', 'e2e/**'],
    plugins: {
      local: {
        rules: {
          'short-functions': shortFunctions,
          'named-numbers': namedNumbers,
        },
      },
    },
    rules: { 'local/short-functions': ['error', LONGEST_FUNCTION] },
  },
  {
    files: ['src/ui/**/*.tsx'],
    rules: { 'local/short-functions': ['error', LONGEST_COMPONENT] },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/*.test.ts', 'src/simulation/random.ts'],
    rules: { 'local/named-numbers': 'error' },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...HARDCODED_TEXTS.map((selector) => ({
          selector,
          message: 'Put the text in src/ui/i18n and show it with t().',
        })),
      ],
    },
  },
  {
    files: ['src/simulation/**/*.ts'],
    ignores: ['src/simulation/**/*.test.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        'Date',
        'performance',
        'window',
        'document',
        'crypto',
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'BinaryExpression[operator="**"]',
          message: 'The last digits differ between browsers.',
        },
      ],
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Use the seeded generator, or a replay changes.',
        },
        ...INEXACT_MATH.map((property) => ({
          object: 'Math',
          property,
          message: 'The last digits differ between browsers. Use exactMath.ts.',
        })),
      ],
    },
  },
  {
    ...forbidImports('simulation', [
      forbidFolders(
        ['render', 'input', 'audio', 'ui'],
        'The simulation knows nothing about graphics, input, sound or menus.',
      ),
      forbidFolders(
        ['content'],
        'The simulation receives content as an argument; import only types.',
        true,
      ),
      {
        group: ['three', 'three/**', 'react', 'react-dom', 'react/**'],
        message: 'The simulation is plain TypeScript.',
      },
    ]),
    ignores: ['src/simulation/**/*.test.ts'],
  },
  forbidImports('content', [
    forbidFolders(
      ['simulation', 'render', 'input', 'audio', 'ui'],
      'Content is data and depends on nothing.',
    ),
  ]),
  forbidImports('input', [
    forbidFolders(
      ['render', 'audio', 'ui'],
      'Input only produces commands for the simulation.',
    ),
  ]),
  forbidImports('render', [
    forbidFolders(
      ['ui', 'input', 'audio'],
      'Drawing only reads the simulation.',
    ),
  ]),
])
