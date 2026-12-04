import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PhraseList, VISIBLE_PHRASES } from './PhraseList'

const NGRAMS = [
  { ngram: 'price', count: 2 },
  { ngram: 'battery life', count: 20 },
  { ngram: 'screen', count: 5 },
]

const phrase = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name},`) })

describe('PhraseList', () => {
  it('ranks phrases by how many reviews contain them and shows their share of reviews', () => {
    render(<PhraseList reviewCount={40} ngrams={NGRAMS} selected={[]} onPick={() => {}} />)
    const names = screen.getAllByRole('button').map((button) => button.textContent)
    expect(names).toEqual(['battery life50%', 'screen13%', 'price5%'])
    expect(phrase('screen')).toHaveAccessibleName('screen, in 5 of 40 reviews')
  })

  it('draws each bar on a fixed 0 to 100% scale, not relative to the top phrase', () => {
    const { container } = render(
      <PhraseList reviewCount={40} ngrams={NGRAMS} selected={[]} onPick={() => {}} />,
    )
    const widths = [...container.querySelectorAll<HTMLElement>('.phrase-bar')].map(
      (bar) => bar.style.width,
    )
    expect(widths).toEqual(['50%', '12.5%', '5%'])
  })

  it('marks phrases that are already aspects', () => {
    render(<PhraseList reviewCount={40} ngrams={NGRAMS} selected={['screen']} onPick={() => {}} />)
    expect(phrase('screen')).toHaveAttribute('aria-pressed', 'true')
    expect(phrase('price')).toHaveAttribute('aria-pressed', 'false')
  })

  it('reports the phrase that was clicked', async () => {
    const onPick = vi.fn()
    render(<PhraseList reviewCount={40} ngrams={NGRAMS} selected={[]} onPick={onPick} />)
    await userEvent.click(phrase('price'))
    expect(onPick).toHaveBeenCalledWith('price')
  })

  it('shows the top phrases first and the rest on request', async () => {
    const many = Array.from({ length: VISIBLE_PHRASES + 6 }, (_, i) => ({
      ngram: `phrase ${i}`,
      count: 100 - i,
    }))
    render(<PhraseList reviewCount={40} ngrams={many} selected={[]} onPick={() => {}} />)
    expect(screen.queryByRole('button', { name: /^phrase 29,/ })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show all 30 phrases' }))
    expect(phrase('phrase 29')).toBeInTheDocument()
  })

  it('explains an empty list', () => {
    render(<PhraseList reviewCount={40} ngrams={[]} selected={[]} onPick={() => {}} />)
    expect(screen.getByText(/no repeated phrases/i)).toBeInTheDocument()
  })
})
