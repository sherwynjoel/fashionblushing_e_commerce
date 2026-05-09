import { ContactForm } from '@/components/contact/ContactForm'

export const metadata = {
  title: 'Contact — Fashion Blush',
  description: 'Get in touch with Fashion Blush.',
}

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16 grid md:grid-cols-2 gap-12 max-w-5xl">
      <div>
        <h1 className="font-serif text-4xl text-brand-dark mb-6">Get in touch</h1>
        <p className="text-brand-dark/80 mb-8">
          Questions about sizing, availability, or shipping? Drop us a note.
        </p>
        <div className="text-brand-dark/90 space-y-2 text-sm">
          <p><strong>Address:</strong> Palapatti, Coimbatore, Tamil Nadu 641305</p>
          <p><strong>Email:</strong> djclothings622@gmail.com</p>
        </div>
      </div>
      <ContactForm />
    </div>
  )
}
