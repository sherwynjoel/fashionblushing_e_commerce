export const metadata = {
  title: 'About — Fashion Blush',
  description: 'The story behind Fashion Blush, Coimbatore.',
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="font-serif text-4xl text-brand-dark mb-8">Our story</h1>
      <div className="space-y-6 text-brand-dark/90 leading-relaxed">
        <p>
          Fashion Blush was started in Palapatti, Coimbatore, with one goal: to make
          comfortable, well-fitting everyday wear that doesn&apos;t compromise on style.
          We focus on leggings, jeggings, shimmer wear, and kids&apos; staples — pieces
          you reach for again and again.
        </p>
        <p>
          Every piece is sourced and finished in Tamil Nadu, with sizing from XS through
          XXL because we believe great fit is non-negotiable.
        </p>
        <p>
          Want to chat?{' '}
          <a href="/contact" className="underline">
            Get in touch
          </a>{' '}
          — we&apos;d love to hear from you.
        </p>
      </div>
    </div>
  )
}
