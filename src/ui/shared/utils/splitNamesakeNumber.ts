const NAMESAKE_NUMBER = / \(\d+\)$/

export function splitNamesakeNumber(name: string) {
  const namesakeNumber = NAMESAKE_NUMBER.exec(name)?.[0] ?? ''
  return {
    ownName: name.slice(0, name.length - namesakeNumber.length),
    namesakeNumber,
  }
}
