export function bodyRows(html: string): string[] {
  const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? ''
  return body.match(/<tr[\s\S]*?<\/tr>/g) ?? []
}
