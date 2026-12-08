import type { SVGProps } from 'react'

// Íconos propios con el mismo trazo que lucide, para lo que lucide no trae.

type IconProps = SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }

function base({ size = 24, strokeWidth = 1.75, ...rest }: IconProps): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...rest,
  }
}

export function PotIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 7h16v3H4z" />
      <path d="M5.5 10l1.4 9.2a1 1 0 0 0 1 .8h8.2a1 1 0 0 0 1-.8L18.5 10" />
    </svg>
  )
}

export function SoilBagIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M7 4h10l1 3-1 13H7L6 7z" />
      <path d="M6 7h12" />
      <path d="M12 16c-2-1-2.5-3-1.5-5 2 .5 2.8 2.4 1.5 5zM12 16c1.6-.9 2.2-2.4 1.5-4" />
    </svg>
  )
}

export function LogoMark(props: IconProps) {
  return (
    <svg {...base({ strokeWidth: 1.6, ...props })} viewBox="0 0 32 32">
      <path d="M16 28C8 23.5 5.5 15.5 8 6c7 1.2 11.5 7 9.2 17" />
      <path d="M16 28c8-4.5 10.5-12.5 8-22-7 1.2-11.5 7-9.2 17" />
      <path d="M16 28V13" />
      <path d="M16 20l-4-4M16 17l3.5-3.5" />
    </svg>
  )
}
