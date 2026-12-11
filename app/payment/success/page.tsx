import { redirect } from 'next/navigation'
import { stripe } from '@/lib/stripe'
import { checkoutVerify } from '@/lib/actions/payment'


export default async function Success({ searchParams }: { searchParams: Promise<{ session_id?: string  }> }) {
  const { session_id } = await searchParams

  if (!session_id){
    throw new Error('Please provide a valid session_id (`cs_test_...`)')
  }

  const {
    status,
    payment_status,
    customer_email,
    metadata,
    payment_intent,
  } = await stripe.checkout.sessions.retrieve(session_id, {
    expand: ['line_items', 'payment_intent']
  })

  if (status === 'open') {
    return redirect('/')
  }

  if (status === 'complete' && payment_status === 'paid') {


const result = await checkoutVerify(session_id)
console.log({result})


    return (
      <section id="success">
        <p>
          We appreciate your business! A confirmation email will be sent to{' '}
           If you have any questions, please email{' '}
          <a href="mailto:orders@example.com">orders@example.com</a>.
        </p>
      </section>
    )
  }
}


//  return (
//     <div className="min-h-screen bg-cream text-ink">
//       <header className="border-b border-line bg-cream/90 backdrop-blur-xl">
//         <div className="mx-auto flex h-[72px] max-w-[960px] items-center justify-between gap-4 px-5 md:px-8">
//           <Link href="/" aria-label="Rentora BD home">
//             <RentoraLogo />
//           </Link>
//         </div>
//       </header>

//       <main className="mx-auto max-w-[640px] px-5 py-16 text-center md:px-8">
//         <div className="text-left">
//           <PaymentStatus variant="success" />
//         </div>

//         <h1 className="mt-6 text-3xl font-extrabold tracking-tight">
//           Payment successful
//         </h1>
//         <p className="mt-3 text-sm leading-6 text-ink-muted">
//           Thanks! Your payment was received. We will confirm your booking
//           shortly.
//         </p>

//         {sessionId ? (
//           <p className="mt-5 inline-flex max-w-full rounded-full border border-line bg-white px-4 py-2 font-mono text-xs break-all text-ink-muted">
//             Stripe reference: {sessionId}
//           </p>
//         ) : null}

//         <div className="mt-8 flex flex-wrap justify-center gap-3">
//           <Link
//             href="/browse-products"
//             className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
//           >
//             <ArrowLeft size={16} />
//             Browse more equipment
//           </Link>
//           <Link
//             href="/"
//             className="inline-flex items-center gap-2 rounded-full border border-brand px-6 py-3 text-sm font-bold text-brand transition hover:bg-brand-soft"
//           >
//             <Home size={16} />
//             Back to home
//           </Link>
//         </div>
//       </main>
//     </div>
//   )