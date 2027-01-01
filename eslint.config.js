import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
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
  'JSXAttribute[name.name=/^(aria-label|alt|title|placeholder|label|hint|description|message)$/]'
const SHOWN_VALUES = `:matches(${TEXT_ATTRIBUTES}, JSXElement, JSXFragment) > JSXExpressionContainer`

const HARDCODED_TEXTS = [
  `JSXText${TEXT}`,
  `${TEXT_ATTRIBUTES} > Literal${TEXT}:not([value=/^https?:/])`,
  `${SHOWN_VALUES} > Literal${TEXT}`,
  `${SHOWN_VALUES} > :matches(ConditionalExpression, LogicalExpression) > Literal${TEXT}`,
  `${SHOWN_VALUES} > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
  `${SHOWN_VALUES} > ConditionalExpression > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]`,
]

const LONGEST_FUNCTION = 45
const LONGEST_COMPONENT = 70
const LONGEST_TEST = 35
const LONGEST_BROWSER_CODE_IN_TEST = 5
const MOST_REPEATS_OF_SEARCHED_TEXT = 2
const CLEAR_NUMBERS = [0, 0.5, 1, 2, 3, 100, 1000]

function isNamedStep(node) {
  return (
    node.type === 'FunctionDeclaration' ||
    node.parent.type === 'MethodDefinition' ||
    node.parent.method === true
  )
}

function countFilledLines(sourceCode, { loc }) {
  return sourceCode.lines
    .slice(loc.start.line - 1, loc.end.line)
    .filter((line) => line.trim() !== '').length
}

const shortTests = {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'integer' }],
    messages: {
      tooLong:
        'This test has {{lines}} lines, and {{limit}} are allowed. Split it into one test for each behaviour, or give similar cases to test.each.',
    },
  },
  create(context) {
    const [limit] = context.options
    return {
      'CallExpression:matches([callee.name="test"], [callee.callee.object.name="test"]) > :function:last-child'(
        body,
      ) {
        const lines = countFilledLines(context.sourceCode, body)
        if (lines > limit) {
          context.report({
            node: body,
            messageId: 'tooLong',
            data: { lines, limit },
          })
        }
      },
    }
  },
}

function isInsideTest(node) {
  for (let outer = node.parent; outer; outer = outer.parent) {
    if (
      outer.type === 'CallExpression' &&
      (outer.callee.name === 'test' ||
        outer.callee.callee?.object?.name === 'test')
    ) {
      return true
    }
  }
  return false
}

const namedBrowserCode = {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'integer' }],
    messages: {
      unnamed:
        'This browser code has {{lines}} lines, and {{limit}} are allowed inside a test. Move it into a function named after what it does.',
    },
  },
  create(context) {
    const [limit] = context.options
    return {
      'CallExpression[callee.property.name=/^(evaluate|evaluateAll|evaluateHandle|waitForFunction|addInitScript)$/] > :function.arguments'(
        code,
      ) {
        const lines = countFilledLines(context.sourceCode, code)
        if (lines > limit && isInsideTest(code)) {
          context.report({
            node: code,
            messageId: 'unnamed',
            data: { lines, limit },
          })
        }
      },
    }
  },
}

const sharedSearchedTexts = {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'integer' }],
    messages: {
      repeated:
        'This file searches for "{{text}}" {{count}} times. Give it one named function, such as startHintOf(page).',
    },
  },
  create(context) {
    const [limit] = context.options
    const searches = new Map()
    return {
      'CallExpression[callee.property.name="getByText"] > Literal.arguments:first-child'(
        text,
      ) {
        searches.set(text.value, [...(searches.get(text.value) ?? []), text])
      },
      'Program:exit'() {
        for (const [text, places] of searches) {
          if (places.length > limit) {
            context.report({
              node: places[limit],
              messageId: 'repeated',
              data: { text, count: places.length },
            })
          }
        }
      },
    }
  },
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

    function countLines(node) {
      return countFilledLines(context.sourceCode, node)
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

const sharedHelpers = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      copied: 'Use {{helper}} instead of writing it again.',
    },
  },
  create(context) {
    const textOf = (node) => context.sourceCode.getText(node)
    const isMath = (node, names) =>
      node.type === 'CallExpression' &&
      names.some((name) => textOf(node.callee) === `Math.${name}`)
    const isCalculation = (node, operator) =>
      node.type === 'BinaryExpression' && node.operator === operator
    const isSquare = (node) =>
      isCalculation(node, '*') && textOf(node.left) === textOf(node.right)
    const isShareOfWayFrom = (start, node) =>
      isCalculation(node, '*') &&
      [node.left, node.right].some(
        (factor) =>
          isCalculation(factor, '-') && textOf(factor.right) === textOf(start),
      )
    const isSlopeLength = (node) =>
      textOf(node) === 'stretch' || textOf(node).startsWith('vectorLength(1,')
    const isSpeedIntoSlope = (node) =>
      isCalculation(node, '/') &&
      isCalculation(node.left, '-') &&
      isCalculation(node.left.left, '*') &&
      isSlopeLength(node.right)
    const isShareBetween = ({ operator, left, right }) =>
      operator === '/' &&
      isCalculation(left, '-') &&
      isCalculation(right, '-') &&
      (textOf(left.right) === textOf(right.right) ||
        textOf(left.left) === textOf(right.left))
    const report = (node, helper) =>
      context.report({ node, messageId: 'copied', data: { helper } })

    return {
      CallExpression(node) {
        if (
          (isMath(node, ['min']) &&
            node.arguments.some((value) => isMath(value, ['max']))) ||
          (isMath(node, ['max']) &&
            node.arguments.some((value) => isMath(value, ['min'])))
        ) {
          report(node, 'clamp')
        }
        const [sum] = node.arguments
        if (
          isMath(node, ['sqrt']) &&
          isCalculation(sum, '+') &&
          isSquare(sum.left) &&
          isSquare(sum.right)
        ) {
          report(node, 'vectorLength')
        }
      },
      BinaryExpression(node) {
        if (node.operator === '+' && isShareOfWayFrom(node.left, node.right)) {
          report(node, 'mix')
        }
        if (isSpeedIntoSlope(node)) {
          report(node, 'speedIntoSlope')
        }
        if (isShareBetween(node)) {
          report(node, 'shareBetween')
        }
        if (['180 / Math.PI', 'Math.PI / 180'].includes(textOf(node))) {
          report(node, 'DEGREE')
        }
      },
      'AssignmentExpression[operator="+="]'(node) {
        if (isShareOfWayFrom(node.left, node.right)) {
          report(node, 'mix')
        }
      },
    }
  },
}

const MOST_FILES_IN_FOLDER = 15

const folderSize = {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'integer' }],
    messages: {
      tooMany:
        'This folder holds {{count}} code files, the limit is {{limit}}. Divide it by feature.',
    },
  },
  create(context) {
    const [limit] = context.options
    return {
      Program(node) {
        const codeFiles = readdirSync(path.dirname(context.filename))
          .filter((name) => /(?<!\.(test|spec))\.tsx?$/.test(name))
          .sort()
        const isFirstFile = path.basename(context.filename) === codeFiles[0]
        if (isFirstFile && codeFiles.length > limit) {
          context.report({
            node,
            messageId: 'tooMany',
            data: { count: codeFiles.length, limit },
          })
        }
      },
    }
  },
}

const SHARED_UI_FOLDERS = {
  components: /^[A-Z]\w*(\.test)?\.tsx$/,
  hooks: /^use[A-Z]\w*(\.test)?\.tsx?$/,
  utils: /^(?!use[A-Z])\w+(\.test)?\.ts$/,
}

const sharedUiFolders = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      wrongFolder:
        'Put components (.tsx) in shared/components, hooks (use….ts) in shared/hooks and plain functions (.ts) in shared/utils.',
    },
  },
  create(context) {
    return {
      Program(node) {
        const folder = path.basename(path.dirname(context.filename))
        const fileName = path.basename(context.filename)
        if (!SHARED_UI_FOLDERS[folder]?.test(fileName)) {
          context.report({ node, messageId: 'wrongFolder' })
        }
      },
    }
  },
}

const MOTHERS_FOLDER = path.join(import.meta.dirname, 'src/test/mothers')

function findMothers() {
  return readdirSync(MOTHERS_FOLDER).flatMap((file) => {
    const code = readFileSync(path.join(MOTHERS_FOLDER, file), 'utf8')
    return [
      ...code.matchAll(/^export function (\w+)[\s\S]*?\): (\w+) \{$/gm),
    ].map(([, mother, type]) => ({ mother, type, file }))
  })
}

const exampleObjects = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      builtByHand:
        'Take the {{type}} from {{mother}}() in src/test/mothers/{{file}} and give it only what this test is about.',
    },
  },
  create(context) {
    const mothers = findMothers()
    return {
      'VariableDeclarator > ObjectExpression.init'(object) {
        const annotation = object.parent.id.typeAnnotation?.typeAnnotation
        const found = mothers.find(
          ({ type }) => type === annotation?.typeName?.name,
        )
        const isBuiltOnAnother = object.properties.some(
          ({ type }) => type === 'SpreadElement',
        )
        if (found && !isBuiltOnAnother) {
          context.report({
            node: object,
            messageId: 'builtByHand',
            data: found,
          })
        }
      },
    }
  },
}

const testFolders = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      wrongFolder:
        'Put example objects in src/test/mothers (…Mother.ts) and other helpers of the tests in src/test/utils.',
    },
  },
  create(context) {
    return {
      Program(node) {
        const folder = path.basename(path.dirname(context.filename))
        const isMother = context.filename.endsWith('Mother.ts')
        if (folder !== (isMother ? 'mothers' : 'utils')) {
          context.report({ node, messageId: 'wrongFolder' })
        }
      },
    }
  },
}

const noTestCode = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { testCode: 'Only tests may import from src/test.' },
  },
  create(context) {
    return {
      'ImportDeclaration[source.value=/^(@|[.][.]?)\\u002F(.*\\u002F)?test\\u002F/]'(
        node,
      ) {
        context.report({ node, messageId: 'testCode' })
      },
    }
  },
}

const SHORTEST_COPY = 4

const filesOfFunctions = new Map()

const copiedFunctions = {
  meta: {
    type: 'suggestion',
    schema: [{ type: 'integer' }],
    messages: {
      copied:
        'The same function is in {{otherFile}}. Keep one in the lowest folder that covers both files; for tests that is src/test/utils or e2e/jumpSteps.ts.',
    },
  },
  create(context) {
    const [shortest] = context.options
    return {
      'Program > FunctionDeclaration, Program > ExportNamedDeclaration > FunctionDeclaration'(
        node,
      ) {
        if (countFilledLines(context.sourceCode, node) < shortest) {
          return
        }
        const code = context.sourceCode
          .getTokens(node)
          .filter(
            (token) => token !== context.sourceCode.getFirstToken(node.id),
          )
          .map(({ value }) => value)
          .join(' ')
        const otherFile = filesOfFunctions.get(code)
        if (otherFile && otherFile !== context.filename) {
          context.report({
            node,
            messageId: 'copied',
            data: { otherFile: path.relative(import.meta.dirname, otherFile) },
          })
        } else {
          filesOfFunctions.set(code, context.filename)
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

function forbidOtherFeatures(folder, wayOut) {
  return forbidImports(folder, [
    {
      group: ['**/features/**', '**/app/**', wayOut],
      message:
        'A feature knows no other feature. Share it or join them in app.',
    },
  ])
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
    rules: { '@typescript-eslint/no-non-null-assertion': 'error' },
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      local: {
        rules: {
          'short-functions': shortFunctions,
          'short-tests': shortTests,
          'named-browser-code': namedBrowserCode,
          'shared-searched-texts': sharedSearchedTexts,
          'named-numbers': namedNumbers,
          'shared-helpers': sharedHelpers,
          'folder-size': folderSize,
          'shared-ui-folders': sharedUiFolders,
          'example-objects': exampleObjects,
          'test-folders': testFolders,
          'no-test-code': noTestCode,
          'copied-functions': copiedFunctions,
        },
      },
    },
    rules: {
      'local/folder-size': ['error', MOST_FILES_IN_FOLDER],
      'local/copied-functions': ['error', SHORTEST_COPY],
    },
  },
  {
    files: ['src/**/*.test.ts'],
    rules: { 'local/example-objects': 'error' },
  },
  {
    files: ['src/test/**/*.ts'],
    rules: { 'local/test-folders': 'error' },
  },
  {
    files: ['{src,scripts}/**/*.{ts,tsx}'],
    ignores: ['**/*.test.ts', 'src/test/**'],
    rules: { 'local/no-test-code': 'error' },
  },
  {
    files: ['src/ui/shared/**/*.{ts,tsx}'],
    rules: { 'local/shared-ui-folders': 'error' },
  },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: [
      'src/shared/exactMath.ts',
      'src/simulation/jump/speedIntoSlope.ts',
    ],
    rules: { 'local/shared-helpers': 'error' },
  },
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['**/*.test.ts', 'e2e/**'],
    rules: { 'local/short-functions': ['error', LONGEST_FUNCTION] },
  },
  {
    files: ['**/*.test.ts', 'e2e/**/*.ts'],
    rules: { 'local/short-tests': ['error', LONGEST_TEST] },
  },
  {
    files: ['e2e/**/*.ts'],
    rules: {
      'local/named-browser-code': ['error', LONGEST_BROWSER_CODE_IN_TEST],
      'local/shared-searched-texts': ['error', MOST_REPEATS_OF_SEARCHED_TEXT],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'MemberExpression[optional=true][object.type="CallExpression"][object.callee.property.name="querySelector"]',
          message:
            'A missing element would be skipped in silence. Use page.locator(…).evaluate(…), which fails when it is missing.',
        },
      ],
    },
  },
  {
    files: ['src/ui/**/*.tsx'],
    rules: { 'local/short-functions': ['error', LONGEST_COMPONENT] },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['**/*.test.ts', 'src/shared/random.ts'],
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
        {
          selector:
            'JSXAttribute[name.name="className"] :matches(JSXExpressionContainer > TemplateLiteral, BinaryExpression[operator="+"], ConditionalExpression > Literal[value=""])',
          message: 'Join the classes with cn() from src/ui/shared/utils/cn.ts.',
        },
      ],
    },
  },
  {
    files: ['src/{shared,simulation,competition}/**/*.ts'],
    ignores: ['src/{shared,simulation,competition}/**/*.test.ts'],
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
  forbidImports('shared', [
    {
      regex: '^(\\.\\./|@/)',
      message: 'Shared code knows no other part of the game.',
    },
    {
      group: ['three', 'three/**', 'react', 'react-dom', 'react/**'],
      message: 'Shared code is plain TypeScript.',
    },
  ]),
  {
    ...forbidImports('simulation', [
      forbidFolders(
        ['competition', 'render', 'input', 'audio', 'ui'],
        'The simulation knows nothing about the competition, graphics, input, sound or menus.',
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
  forbidImports('competition', [
    forbidFolders(
      ['render', 'input', 'audio', 'ui'],
      'The competition joins content with the simulation and shows nothing.',
    ),
    {
      group: ['three', 'three/**', 'react', 'react-dom', 'react/**'],
      message: 'The competition is plain TypeScript.',
    },
  ]),
  forbidImports('content', [
    forbidFolders(
      ['shared', 'simulation', 'competition', 'render', 'input', 'audio', 'ui'],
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
  forbidOtherFeatures('ui/features', '../**'),
  forbidOtherFeatures('ui/features/*/*', '../../**'),
  forbidImports('ui/shared', [
    forbidFolders(['features', 'app'], 'Shared parts know no feature.'),
  ]),
])
