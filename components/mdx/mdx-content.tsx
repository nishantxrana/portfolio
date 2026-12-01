import * as runtime from 'react/jsx-runtime'
import Link from 'next/link'
import type { ComponentProps } from 'react'

function A({ href = '', ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/') || href.startsWith('#')) return <Link href={href} {...props} />
  return <a href={href} target="_blank" rel="noopener" {...props} />
}

const components = { a: A }

/** Renders Velite-compiled MDX (a function body string) on the server. */
export function MDXContent({ code }: { code: string }) {
  const fn = new Function(code)
  const Component = fn({ ...runtime }).default as React.ComponentType<{ components: typeof components }>
  return <Component components={components} />
}
