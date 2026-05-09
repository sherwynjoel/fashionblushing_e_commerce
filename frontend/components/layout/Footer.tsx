import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-brand-peach border-t border-brand-apricot mt-16">
      <div className="container mx-auto px-4 py-10 grid gap-8 md:grid-cols-4">
        <div>
          <h3 className="font-serif text-lg text-brand-dark mb-3">Fashion Blush</h3>
          <p className="text-sm text-brand-dark/80">
            Curated leggings, jeggings, and shimmer wear from Coimbatore.
          </p>
        </div>
        <div>
          <h4 className="font-medium text-brand-dark mb-3">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/products" className="hover:underline">All Products</Link></li>
            <li><Link href="/kids" className="hover:underline">Kids Wear</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-brand-dark mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:underline">About</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-brand-dark mb-3">Get in touch</h4>
          <p className="text-sm text-brand-dark/80">
            Palapatti, Coimbatore<br />
            Tamil Nadu 641305<br />
            djclothings622@gmail.com
          </p>
        </div>
      </div>
      <div className="border-t border-brand-apricot/50 py-4 text-center text-xs text-brand-dark/70">
        © {new Date().getFullYear()} Fashion Blush. All rights reserved.
      </div>
    </footer>
  )
}
