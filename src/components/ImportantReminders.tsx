import { motion } from 'framer-motion'
import { FloralDivider } from './FloralDivider'

export function ImportantReminders() {
  return (
    <motion.section
      id="gift-guide"
      className="mx-auto flex w-full max-w-lg flex-col items-center px-6 py-10 text-center"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <FloralDivider className="" />
      <h2 className="font-display text-[22px] font-medium uppercase tracking-[0.14em] text-sage-900 sm:text-[26px]">
        Important Reminders
      </h2>
      <ul className="mt-5 max-w-sm list-disc space-y-3 pl-5 text-left font-display text-[15px] leading-relaxed text-sage-900">
        <li>
          We request to refrain from taking pictures and video recordings during the ceremony and
          celebration.
        </li>
        <li>
          Due to venue capacity, we can only accommodate guests listed on the invitation. We
          appreciate your understanding in not bringing uninvited guests.
        </li>
      </ul>

    </motion.section>
  )
}
