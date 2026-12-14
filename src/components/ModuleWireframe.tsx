import React from 'react';
import { ModuleType } from '../types/aplus';

interface ModuleWireframeProps {
  type: ModuleType;
  className?: string;
}

/**
 * Crisp schematic SVG wireframe preview matching Amazon Seller Central's
 * authentic "Add Module" visual selector cards.
 */
export const ModuleWireframe: React.FC<ModuleWireframeProps> = ({ type, className = '' }) => {
  const imgFill = '#D9E5E8';
  const imgStroke = '#8CAAB3';
  const lineDark = '#4D5B61';
  const lineLight = '#98A4A9';
  const accent = '#008296';

  const ImageBox = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} fill={imgFill} stroke={imgStroke} strokeWidth={0.8} />
      <path
        d={`M ${x + w * 0.2} ${y + h * 0.78} L ${x + w * 0.42} ${y + h * 0.48} L ${x + w * 0.6} ${y + h * 0.68} L ${x + w * 0.72} ${y + h * 0.56} L ${x + w * 0.85} ${y + h * 0.78} Z`}
        fill="#A4BDC4"
      />
      <circle cx={x + w * 0.34} cy={y + h * 0.32} r={Math.min(w, h) * 0.09} fill="#A4BDC4" />
    </g>
  );

  const TextLines = ({
    x,
    y,
    w,
    lines = 3,
    heading = true,
  }: {
    x: number;
    y: number;
    w: number;
    lines?: number;
    heading?: boolean;
  }) => (
    <g>
      {heading && <rect x={x} y={y} width={w * 0.68} height={3.2} rx={1} fill={lineDark} />}
      {Array.from({ length: lines }).map((_, idx) => (
        <rect
          key={idx}
          x={x}
          y={y + (heading ? 6 : 0) + idx * 4.5}
          width={idx === lines - 1 ? w * 0.72 : w}
          height={2}
          rx={0.8}
          fill={lineLight}
        />
      ))}
    </g>
  );

  return (
    <svg
      viewBox="0 0 160 88"
      className={`w-full h-auto bg-[#FAFBFC] border border-[#E3E6E6] rounded-[3px] ${className}`}
      aria-hidden="true"
    >
      {type === 'standard_company_logo' && (
        <g>
          <rect x={42} y={24} width={76} height={40} rx={2} fill={imgFill} stroke={imgStroke} strokeWidth={0.9} />
          <text x={80} y={47} textAnchor="middle" fontSize="9" fontWeight="600" fill="#46636B">
            LOGO
          </text>
        </g>
      )}

      {type === 'standard_comparison_chart' && (
        <g>
          {[0, 1, 2, 3].map((c) => (
            <g key={c}>
              <ImageBox x={36 + c * 29} y={8} w={23} h={24} />
              <rect x={36 + c * 29} y={35} width={23} height={2.5} rx={0.8} fill={lineDark} />
            </g>
          ))}
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x={8} y={44 + r * 10} width={144} height={8} fill={r % 2 === 0 ? '#EEF2F3' : '#FFFFFF'} />
              <rect x={11} y={47 + r * 10} width={18} height={2} fill={lineDark} />
              {[0, 1, 2, 3].map((c) => (
                <circle key={c} cx={47 + c * 29} cy={48 + r * 10} r={2} fill={c % 2 === r % 2 ? accent : '#B8C2C7'} />
              ))}
            </g>
          ))}
        </g>
      )}

      {type === 'standard_four_image_text' && (
        <g>
          {[0, 1, 2, 3].map((c) => (
            <g key={c}>
              <ImageBox x={10 + c * 36} y={10} w={31} h={31} />
              <TextLines x={10 + c * 36} y={46} w={31} lines={3} />
            </g>
          ))}
        </g>
      )}

      {type === 'standard_four_image_quadrant' && (
        <g>
          {[
            [10, 10],
            [84, 10],
            [10, 48],
            [84, 48],
          ].map(([x, y], idx) => (
            <g key={idx}>
              <ImageBox x={x} y={y} w={24} h={28} />
              <TextLines x={x + 28} y={y + 2} w={38} lines={3} />
            </g>
          ))}
        </g>
      )}

      {type === 'standard_image_dark_overlay' && (
        <g>
          <ImageBox x={8} y={12} w={144} h={64} />
          <rect x={16} y={22} width={58} height={44} rx={1.5} fill="#1B252E" fillOpacity={0.86} />
          <rect x={22} y={30} width={38} height={3.2} rx={1} fill="#FFFFFF" />
          <rect x={22} y={38} width={46} height={2} rx={0.8} fill="#CBD5E1" />
          <rect x={22} y={43} width={46} height={2} rx={0.8} fill="#CBD5E1" />
          <rect x={22} y={48} width={32} height={2} rx={0.8} fill="#CBD5E1" />
        </g>
      )}

      {type === 'standard_image_light_overlay' && (
        <g>
          <ImageBox x={8} y={12} w={144} h={64} />
          <rect x={16} y={22} width={58} height={44} rx={1.5} fill="#FFFFFF" fillOpacity={0.92} stroke="#D5D9D9" strokeWidth={0.6} />
          <TextLines x={22} y={30} w={46} lines={3} />
        </g>
      )}

      {type === 'standard_image_header_text' && (
        <g>
          <ImageBox x={10} y={8} w={140} h={46} />
          <TextLines x={10} y={59} w={140} lines={3} />
        </g>
      )}

      {type === 'standard_multiple_image_a' && (
        <g>
          <ImageBox x={10} y={10} w={52} h={52} />
          <TextLines x={68} y={12} w={82} lines={5} />
          {[0, 1, 2, 3].map((t) => (
            <rect
              key={t}
              x={10 + t * 36}
              y={68}
              width={32}
              height={12}
              rx={1.5}
              fill={t === 0 ? accent : '#E3E8EA'}
            />
          ))}
        </g>
      )}

      {(type === 'standard_product_description_text' || type === 'standard_text') && (
        <g>
          <TextLines x={16} y={18} w={128} lines={6} heading={type === 'standard_text'} />
        </g>
      )}

      {type === 'standard_single_image_highlights' && (
        <g>
          <ImageBox x={10} y={14} w={42} h={56} />
          <TextLines x={57} y={16} w={46} lines={6} />
          <rect x={108} y={14} width={42} height={58} rx={1.5} fill="#EEF2F3" stroke="#D5D9D9" strokeWidth={0.7} />
          <TextLines x={113} y={20} w={32} lines={5} />
        </g>
      )}

      {type === 'standard_single_image_sidebar' && (
        <g>
          <ImageBox x={10} y={12} w={44} h={58} />
          <TextLines x={59} y={14} w={42} lines={6} />
          <rect x={106} y={12} width={44} height={64} rx={1.5} fill="#F4F6F6" stroke="#D5D9D9" strokeWidth={0.7} />
          <ImageBox x={110} y={16} w={36} h={22} />
          <TextLines x={110} y={42} w={36} lines={3} />
        </g>
      )}

      {type === 'standard_single_image_specs_detail' && (
        <g>
          <ImageBox x={10} y={14} w={42} h={56} />
          <TextLines x={57} y={15} w={44} lines={3} />
          <TextLines x={57} y={44} w={44} lines={3} />
          <rect x={106} y={14} width={44} height={60} rx={1.5} fill="#F4F6F6" stroke="#D5D9D9" strokeWidth={0.7} />
          <TextLines x={111} y={20} w={34} lines={5} />
        </g>
      )}

      {type === 'standard_single_left_image' && (
        <g>
          <ImageBox x={12} y={14} w={52} h={60} />
          <TextLines x={72} y={18} w={76} lines={6} />
        </g>
      )}

      {type === 'standard_single_right_image' && (
        <g>
          <TextLines x={12} y={18} w={76} lines={6} />
          <ImageBox x={96} y={14} w={52} h={60} />
        </g>
      )}

      {type === 'standard_three_images_text' && (
        <g>
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <ImageBox x={10 + c * 48} y={10} w={42} h={36} />
              <TextLines x={10 + c * 48} y={51} w={42} lines={3} />
            </g>
          ))}
        </g>
      )}

      {type === 'standard_tech_specs' && (
        <g>
          <rect x={12} y={10} width={54} height={3.5} rx={1} fill={lineDark} />
          {[0, 1, 2, 3, 4].map((r) => (
            <g key={r}>
              <rect x={12} y={18 + r * 12} width={136} height={10} fill={r % 2 === 0 ? '#EEF2F3' : '#FFFFFF'} />
              <rect x={16} y={22 + r * 12} width={40} height={2.2} fill={lineDark} />
              <rect x={68} y={22 + r * 12} width={68} height={2.2} fill={lineLight} />
            </g>
          ))}
        </g>
      )}

      {/* Brand Story Wireframes */}
      {type === 'brand_story_background' && (
        <g>
          <ImageBox x={6} y={8} w={148} h={72} />
          <rect x={14} y={24} width={52} height={40} rx={2} fill="#FFFFFF" fillOpacity={0.92} />
          <TextLines x={19} y={30} w={42} lines={3} />
          <rect x={76} y={20} width={32} height={48} rx={2} fill="#FFFFFF" fillOpacity={0.75} stroke="#CBD5E1" strokeWidth={0.6} />
          <rect x={114} y={20} width={32} height={48} rx={2} fill="#FFFFFF" fillOpacity={0.75} stroke="#CBD5E1" strokeWidth={0.6} />
        </g>
      )}

      {type === 'brand_story_asin_showcase' && (
        <g>
          <rect x={28} y={8} width={104} height={72} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <rect x={36} y={14} width={52} height={3} rx={1} fill={lineDark} />
          <ImageBox x={36} y={21} w={40} h={22} />
          <ImageBox x={84} y={21} w={40} h={22} />
          <ImageBox x={36} y={46} w={40} h={22} />
          <ImageBox x={84} y={46} w={40} h={22} />
          <rect x={36} y={72} width={44} height={2.5} rx={1} fill={accent} />
        </g>
      )}

      {type === 'brand_story_focus_image' && (
        <g>
          <rect x={46} y={8} width={68} height={72} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <ImageBox x={50} y={12} w={60} h={52} />
          <rect x={54} y={69} width={42} height={3} rx={1} fill={lineDark} />
        </g>
      )}

      {type === 'brand_story_logo_description' && (
        <g>
          <rect x={38} y={10} width={84} height={68} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <ImageBox x={52} y={16} w={56} h={22} />
          <TextLines x={46} y={44} w={68} lines={4} heading={false} />
        </g>
      )}

      {type === 'brand_story_qa' && (
        <g>
          <rect x={34} y={8} width={92} height={72} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <TextLines x={42} y={16} w={76} lines={2} />
          <TextLines x={42} y={38} w={76} lines={2} />
          <TextLines x={42} y={60} w={76} lines={1} />
        </g>
      )}

      {type === 'brand_story_single_asin_spotlight' && (
        <g>
          <rect x={42} y={7} width={76} height={74} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <ImageBox x={47} y={11} w={66} h={38} />
          <TextLines x={47} y={53} w={66} lines={2} />
          <rect x={47} y={72} width={34} height={4} rx={1} fill={accent} />
        </g>
      )}

      {type === 'brand_story_text_card' && (
        <g>
          <rect x={32} y={10} width={96} height={68} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <TextLines x={42} y={20} w={76} lines={5} />
          <rect x={42} y={66} width={44} height={3} rx={1} fill={accent} />
        </g>
      )}

      {type === 'brand_story_storefront_collection' && (
        <g>
          <rect x={26} y={8} width={108} height={72} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <rect x={34} y={14} width={60} height={3} rx={1} fill={lineDark} />
          <ImageBox x={34} y={22} w={44} h={36} />
          <ImageBox x={82} y={22} w={44} h={36} />
          <rect x={34} y={65} width={52} height={3} rx={1} fill={accent} />
        </g>
      )}

      {type === 'brand_story_heritage_timeline' && (
        <g>
          <rect x={30} y={8} width={100} height={72} rx={2} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={0.9} />
          <line x1={44} y1={20} x2={44} y2={68} stroke={accent} strokeWidth={1.2} />
          {[22, 44, 66].map((cy, idx) => (
            <g key={idx}>
              <circle cx={44} cy={cy} r={3} fill={accent} />
              <rect x={52} y={cy - 4} width={22} height={3} rx={1} fill={lineDark} />
              <rect x={52} y={cy + 2} width={68} height={2} rx={0.8} fill={lineLight} />
            </g>
          ))}
        </g>
      )}

      {/* Premium A+ Wireframes */}
      {type === 'premium_background_image_text' && (
        <g>
          <ImageBox x={6} y={8} w={148} h={72} />
          <rect x={14} y={18} width={64} height={52} rx={2} fill="#111827" fillOpacity={0.84} />
          <rect x={20} y={26} width={44} height={3.5} rx={1} fill="#FFFFFF" />
          <rect x={20} y={35} width={50} height={2} rx={0.8} fill="#CBD5E1" />
          <rect x={20} y={41} width={50} height={2} rx={0.8} fill="#CBD5E1" />
          <rect x={20} y={47} width={36} height={2} rx={0.8} fill="#CBD5E1" />
        </g>
      )}

      {type === 'premium_full_image' && (
        <g>
          <ImageBox x={6} y={10} w={148} h={68} />
          <rect x={44} y={56} width={72} height={14} rx={1.5} fill="#0F172A" fillOpacity={0.75} />
          <rect x={52} y={61} width={56} height={3} rx={1} fill="#FFFFFF" />
        </g>
      )}

      {type === 'premium_full_video' && (
        <g>
          <rect x={6} y={10} width={148} height={68} rx={2} fill="#1E293B" stroke="#334155" strokeWidth={0.9} />
          <circle cx={80} cy={44} r={13} fill="#FFFFFF" fillOpacity={0.92} />
          <polygon points="76,38 76,50 87,44" fill={accent} />
          <rect x={14} y={68} width={132} height={3} rx={1.5} fill="#475569" />
          <rect x={14} y={68} width={48} height={3} rx={1.5} fill={accent} />
        </g>
      )}

      {type === 'premium_video_with_text' && (
        <g>
          <rect x={8} y={14} width={76} height={60} rx={2} fill="#1E293B" />
          <circle cx={46} cy={44} r={10} fill="#FFFFFF" fillOpacity={0.92} />
          <polygon points="43,39 43,49 52,44" fill={accent} />
          <TextLines x={92} y={20} w={60} lines={6} />
        </g>
      )}

      {type === 'premium_video_image_carousel' && (
        <g>
          <rect x={6} y={8} width={148} height={50} rx={2} fill="#1E293B" />
          <circle cx={80} cy={33} r={10} fill="#FFFFFF" fillOpacity={0.92} />
          <polygon points="77,28 77,38 86,33" fill={accent} />
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={10 + i * 36}
              y={63}
              width={32}
              height={16}
              rx={1.5}
              fill={i === 0 ? accent : imgFill}
              stroke={i === 0 ? accent : imgStroke}
              strokeWidth={0.8}
            />
          ))}
        </g>
      )}

      {type === 'premium_navigation_carousel' && (
        <g>
          <ImageBox x={6} y={10} w={148} h={52} />
          <rect x={6} y={66} width={148} height={14} rx={1.5} fill="#E7ECEE" />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={14 + i * 46}
              y={71}
              width={36}
              height={4}
              rx={1}
              fill={i === 0 ? accent : '#9AA7AC'}
            />
          ))}
        </g>
      )}

      {type === 'premium_regimen_carousel' && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect
                x={12 + i * 46}
                y={8}
                width={40}
                height={12}
                rx={2}
                fill={i === 0 ? accent : '#E7ECEE'}
              />
              <rect
                x={20 + i * 46}
                y={13}
                width={24}
                height={2.5}
                rx={1}
                fill={i === 0 ? '#FFFFFF' : lineDark}
              />
            </g>
          ))}
          <ImageBox x={12} y={24} w={84} h={56} />
          <TextLines x={102} y={28} w={46} lines={6} />
        </g>
      )}

      {type === 'premium_simple_image_carousel' && (
        <g>
          <ImageBox x={12} y={10} w={136} h={58} />
          <circle cx={20} cy={39} r={5} fill="#FFFFFF" fillOpacity={0.9} />
          <circle cx={140} cy={39} r={5} fill="#FFFFFF" fillOpacity={0.9} />
          {[0, 1, 2, 3].map((d) => (
            <circle key={d} cx={66 + d * 9} cy={76} r={2.4} fill={d === 0 ? accent : '#CBD5E1'} />
          ))}
        </g>
      )}

      {type === 'premium_hotspot' && (
        <g>
          <ImageBox x={6} y={10} w={148} h={68} />
          {[
            [44, 38],
            [86, 48],
            [116, 30],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r={6} fill="#FFFFFF" stroke={accent} strokeWidth={1.6} />
              <circle cx={cx} cy={cy} r={2} fill={accent} />
            </g>
          ))}
        </g>
      )}

      {type === 'premium_hotspot_2' && (
        <g>
          <ImageBox x={6} y={8} w={148} h={46} />
          {[
            [42, 28],
            [86, 34],
            [122, 24],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r={5} fill={idx === 0 ? accent : '#FFFFFF'} stroke={accent} strokeWidth={1.4} />
          ))}
          {[0, 1, 2].map((c) => (
            <rect
              key={c}
              x={8 + c * 49}
              y={59}
              width={45}
              height={20}
              rx={2}
              fill={c === 0 ? '#EFF8F9' : '#FFFFFF'}
              stroke={c === 0 ? accent : '#CBD5E1'}
              strokeWidth={0.9}
            />
          ))}
        </g>
      )}

      {type === 'premium_dual_images_text' && (
        <g>
          <ImageBox x={8} y={10} w={68} h={42} />
          <TextLines x={8} y={56} w={68} lines={3} />
          <ImageBox x={84} y={10} w={68} h={42} />
          <TextLines x={84} y={56} w={68} lines={3} />
        </g>
      )}

      {type === 'premium_four_images_text' && (
        <g>
          {[0, 1, 2, 3].map((c) => (
            <g key={c}>
              <ImageBox x={8 + c * 37} y={10} w={33} h={28} />
              <TextLines x={8 + c * 37} y={43} w={33} lines={4} />
            </g>
          ))}
        </g>
      )}

      {(type === 'premium_single_image_text' || type === 'premium_single_left_image') && (
        <g>
          <ImageBox x={8} y={12} w={74} h={64} />
          <TextLines x={90} y={18} w={62} lines={7} />
        </g>
      )}

      {type === 'premium_single_right_image' && (
        <g>
          <TextLines x={8} y={18} w={62} lines={7} />
          <ImageBox x={78} y={12} w={74} h={64} />
        </g>
      )}

      {type === 'premium_comparison_table' && (
        <g>
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <ImageBox x={36 + c * 39} y={8} w={32} h={24} />
              <rect x={36 + c * 39} y={35} width={32} height={7} rx={3.5} fill="#FFD814" />
            </g>
          ))}
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={8} y={47 + r * 11} width={144} height={9} fill={r % 2 === 0 ? '#EEF2F3' : '#FFFFFF'} />
              <rect x={11} y={50 + r * 11} width={20} height={2} fill={lineDark} />
            </g>
          ))}
        </g>
      )}

      {type === 'premium_comparison_table_2' && (
        <g>
          {[0, 1, 2].map((c) => (
            <g key={c}>
              <rect x={10 + c * 48} y={8} width={44} height={72} rx={2} fill={c === 0 ? '#EFF8F9' : '#FFFFFF'} stroke={c === 0 ? accent : '#CBD5E1'} strokeWidth={0.8} />
              <ImageBox x={15 + c * 48} y={13} w={34} h={24} />
              <rect x={15 + c * 48} y={42} width={28} height={3} rx={1} fill={lineDark} />
              <rect x={15 + c * 48} y={49} width={34} height={2} rx={0.8} fill={lineLight} />
              <rect x={15 + c * 48} y={55} width={34} height={2} rx={0.8} fill={lineLight} />
              <rect x={15 + c * 48} y={66} width={34} height={8} rx={1.5} fill={accent} />
            </g>
          ))}
        </g>
      )}

      {type === 'premium_qa' && (
        <g>
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={14} y={12 + r * 22} width={132} height={18} rx={2} fill="#FFFFFF" stroke="#D5D9D9" strokeWidth={0.8} />
              <rect x={20} y={19 + r * 22} width={80} height={3} rx={1} fill={lineDark} />
              <path d={`M 134 ${18 + r * 22} L 138 ${22 + r * 22} L 142 ${18 + r * 22}`} fill="none" stroke={accent} strokeWidth={1.2} />
            </g>
          ))}
        </g>
      )}

      {type === 'premium_text' && (
        <g>
          <rect x={12} y={14} width={136} height={60} rx={2} fill="#F3F5F6" stroke="#D5D9D9" strokeWidth={0.8} />
          <rect x={44} y={24} width={72} height={4.5} rx={1} fill={lineDark} />
          <rect x={26} y={35} width={108} height={2.5} rx={0.8} fill={lineLight} />
          <rect x={32} y={42} width={96} height={2.5} rx={0.8} fill={lineLight} />
          <rect x={40} y={49} width={80} height={2.5} rx={0.8} fill={lineLight} />
        </g>
      )}
    </svg>
  );
};
