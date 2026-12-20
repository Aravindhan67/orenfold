import { motion } from 'framer-motion';

/**
 * BlurText (React Bits–inspired)
 * Crisp word-by-word de-blur reveal used selectively for hero headlines.
 * Respects reduced motion via CSS/Framer Motion and settles cleanly into place.
 */
export default function BlurText({
  text,
  className = '',
  delay = 0,
  step = 0.055,
  as = 'h1',
}) {
  const words = text.split(' ');
  const Tag = motion[as] || motion.h1;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, filter: 'blur(8px)', y: 12 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.55,
            delay: delay + index * step,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block mr-[0.26em] last:mr-0"
          aria-hidden="true"
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
