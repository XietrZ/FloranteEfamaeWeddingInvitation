import { motion } from 'framer-motion'
import { FloralDivider } from './FloralDivider'

export function GiftGuide() {
  return (
    <motion.section
      id="gift-guide"
      className="guest-section scroll-mt-20 mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-14 text-center sm:px-6"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralDivider className="" />
      
      <h2 className="flex flex-col items-center text-sage-800 ">
        <span className="font-script mt-3  text-[2.75rem] leading-none sm:text-[3.25rem] ">
          Gift Guide
        </span>
      </h2>

      <div className="mt-5 max-w-sm space-y-4 font-display text-[15px] leading-relaxed text-sage-700">
        <p>Your presence and prayers on our special day are already a wonderful gift to us.</p>
        <p>
          However, for those who wish to bless us with a gift, we would be truly grateful for a
          monetary gift as we begin this new chapter together.
        </p>
        <p>For your convenience, you may also send your gift through the QR code below.</p>
      </div>

      <div className="mt-6 flex h-[7.5rem] w-[7.5rem] items-center justify-center overflow-hidden border border-beige-300 bg-beige-50/40 p-1.5">
        <img
          src="/gift-qr.png"
          alt="Gift transfer QR code"
          className="h-full w-full object-contain"
          loading="lazy"
          decoding="async"
        />
      </div>

    
    </motion.section>
  )
}
