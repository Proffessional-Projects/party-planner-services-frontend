import { Quote } from 'lucide-react'

import Typography from '@/components/core/Typography'
import { GlassCard } from '@/components/glass-card'
import { StarRating } from '@/components/StarRating'
import strings from '@/locales/en.json'
import {
  TESTIMONIALS,
  TESTIMONIALS_STATS
} from '@/module/common/constants/landingPage'

const { testimonials: t } = strings

export default function TestimonialsSection() {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-16 overflow-visible text-center">
          <Typography
            variant="heading"
            className="mb-4 font-poppins font-bold text-foreground"
          >
            {t.title}{' '}
            <span
              className="block bg-gradient-to-r from-pastel-blue to-pastel-lavender bg-clip-text pb-0.5 leading-[1.2] text-transparent"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              {t.titleHighlight}
            </span>
          </Typography>
          <Typography className="mx-auto max-w-2xl pb-0.5 leading-relaxed text-muted-foreground">
            {t.description}
          </Typography>
        </div>

        {/* Testimonials Grid */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-2">
          {TESTIMONIALS.map((testimonial, index) => (
            <GlassCard
              key={testimonial.id}
              variant="frosted"
              className="group relative overflow-hidden rounded-2xl p-8 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Quote & Rating */}
              <div className="mb-6 flex items-start justify-between">
                <Quote className="size-9 text-pastel-blue/50" />
                <StarRating rating={testimonial.rating} />
              </div>

              {/* Testimonial Text */}
              <blockquote className="mb-8 font-inter text-base leading-relaxed text-foreground/90 md:text-lg">
                &ldquo;{testimonial.content}&rdquo;
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="size-12 rounded-full object-cover"
                />
                <div>
                  <Typography
                    variant="extraSmall"
                    className="font-poppins font-bold text-primary"
                  >
                    {testimonial.name}
                  </Typography>
                  <Typography
                    variant="extraSmall"
                    className="text-muted-foreground"
                  >
                    {testimonial.event}
                  </Typography>
                </div>
              </div>

              {/* Hover Gradient Bar */}
              <div className="mt-6 h-1 origin-left scale-x-0 rounded-full bg-gradient-to-r from-pastel-pink to-pastel-blue transition-transform duration-700 group-hover:scale-x-100" />
            </GlassCard>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mx-auto mt-20 grid max-w-4xl grid-cols-1 gap-10 md:grid-cols-3">
          {TESTIMONIALS_STATS.map((stat, index) => (
            <div
              key={index}
              className="text-center animate-in fade-in slide-in-from-bottom-8"
              style={{ animationDelay: `${index * 100 + 300}ms` }}
            >
              <Typography
                variant="heading"
                className="mb-2 font-poppins font-extrabold text-primary"
              >
                {stat.value}
              </Typography>
              <Typography className="font-medium text-muted-foreground">
                {stat.label}
              </Typography>
              {index === 0 && (
                <div className="mt-3 flex justify-center">
                  <StarRating rating={5} size="md" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
