import {
  CalendarDays,
  Factory,
  Leaf,
  MapPin,
  ArrowUpRight,
} from 'lucide-react';
import { companyInfo } from '../../data/company';

const highlights = [
  {
    number: '01',
    icon: CalendarDays,
    label: 'Established',
    value: String(companyInfo.establishedYear),
    description: 'Year of establishment',
  },
  {
    number: '02',
    icon: Factory,
    label: 'Business Role',
    value: 'Manufacturer &',
    valueSecondLine: 'wholesale trader',
    description: 'Source-listed company information',
  },
  {
    number: '03',
    icon: Leaf,
    label: 'Product Focus',
    value: 'Oil products &',
    valueSecondLine: 'agricultural commodities',
    description: 'Source-listed categories',
  },
  {
    number: '04',
    icon: MapPin,
    label: 'Location',
    value: companyInfo.city,
    valueSecondLine: companyInfo.state,
    description: companyInfo.country,
  },
];

export function BusinessHighlights() {
  return (
    <section
      id="at-a-glance"
      className="
        relative
        overflow-hidden
        bg-[#111512]
        text-white
        border-y
        border-white/10
      "
    >
      {/* Subtle background glow */}
      <div
        className="
          absolute
          -top-32
          left-1/3
          w-[500px]
          h-[300px]
          rounded-full
          bg-[#c6a15b]/[0.035]
          blur-[100px]
          pointer-events-none
        "
        aria-hidden="true"
      />

      {/* Decorative gold line */}
      <div
        className="
          absolute
          top-0
          left-0
          right-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-[#c6a15b]/50
          to-transparent
        "
        aria-hidden="true"
      />

      <div className="page-width relative z-10">

        {/* Header */}
        <div
          className="
            py-10
            md:py-12
            flex
            flex-col
            md:flex-row
            md:items-end
            md:justify-between
            gap-5
          "
        >
          <div>
            <p className="eyebrow text-[#c6a15b] mb-3">
              At a Glance
            </p>

            <h2
              className="
                !text-[28px]
                sm:!text-[34px]
                md:!text-[40px]
                !mb-0
                text-white
              "
            >
              The essentials,
              <br />
              <em className="text-white/80">
                at a glance.
              </em>
            </h2>
          </div>

          <p
            className="
              max-w-md
              text-xs
              md:text-sm
              !leading-7
              !mb-0
              text-[#B8BDB7]
            "
          >
            A concise view of source-listed company information,
            presented without adding unsupported business claims.
          </p>
        </div>

        {/* Highlight grid */}
        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-4
            border-t
            border-white/10
          "
        >
          {highlights.map((item, index) => {
            const Icon = item.icon;

            return (
              <article
                key={item.number}
                className={`
                  group
                  relative
                  min-h-[210px]
                  p-6
                  md:p-7
                  border-b
                  sm:border-b
                  lg:border-b-0
                  border-white/10
                  ${
                    index !== highlights.length - 1
                      ? 'lg:border-r'
                      : ''
                  }
                  transition-all
                  duration-500
                  hover:bg-white/[0.025]
                `}
              >
                {/* Number */}
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    mb-9
                  "
                >
                  <span
                    className="
                      font-mono
                      text-[10px]
                      tracking-[0.2em]
                      text-[#c6a15b]
                    "
                  >
                    {item.number}
                  </span>

                  <div
                    className="
                      w-9
                      h-9
                      rounded-full
                      border
                      border-white/10
                      flex
                      items-center
                      justify-center
                      text-white/75
                      transition-all
                      duration-500
                      group-hover:border-[#c6a15b]/60
                      group-hover:text-[#c6a15b]
                      group-hover:rotate-6
                    "
                  >
                    <Icon size={15} strokeWidth={1.5} />
                  </div>
                </div>

                {/* Label */}
                <p
                  className="
                    !mb-2
                    font-mono
                    text-[9px]
                    uppercase
                    tracking-[0.18em]
                    text-[#B8BDB7]
                  "
                >
                  {item.label}
                </p>

                {/* Value */}
                <div
                  className="
                    min-h-[52px]
                    text-lg
                    md:text-xl
                    font-semibold
                    tracking-[-0.025em]
                    text-white
                    leading-tight
                  "
                >
                  <span className="block">
                    {item.value}
                  </span>

                  {item.valueSecondLine && (
                    <span className="block text-white/75">
                      {item.valueSecondLine}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p
                  className="
                    !mb-0
                    mt-4
                    text-[10px]
                    !leading-5
                    text-[#B8BDB7]
                  "
                >
                  {item.description}
                </p>

                {/* Hover arrow */}
                <ArrowUpRight
                  size={14}
                  className="
                    absolute
                    right-7
                    bottom-7
                    text-[#c6a15b]
                    opacity-0
                    translate-x-[-4px]
                    translate-y-[4px]
                    transition-all
                    duration-300
                    group-hover:opacity-100
                    group-hover:translate-x-0
                    group-hover:translate-y-0
                  "
                  aria-hidden="true"
                />

                {/* Bottom gold indicator */}
                <span
                  className="
                    absolute
                    bottom-0
                    left-0
                    h-px
                    w-0
                    bg-[#c6a15b]
                    transition-all
                    duration-500
                    group-hover:w-full
                  "
                  aria-hidden="true"
                />
              </article>
            );
          })}
        </div>

        {/* Bottom source note */}
        <div
          className="
            py-5
            flex
            items-center
            gap-2
            border-t
            border-white/10
          "
        >
          <span
            className="
              w-1.5
              h-1.5
              rounded-full
              bg-[#c6a15b]
              shadow-[0_0_8px_rgba(198,161,91,0.5)]
            "
            aria-hidden="true"
          />

          <span
            className="
              font-mono
              text-[8px]
              uppercase
              tracking-[0.15em]
              text-[#B8BDB7]
            "
          >
            Company information shown as source-listed details
          </span>
        </div>
      </div>
    </section>
  );
}
