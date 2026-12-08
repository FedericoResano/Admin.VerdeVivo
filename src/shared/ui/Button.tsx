import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import styles from './Button.module.css'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface StyleProps {
  variant?: Variant
  size?: Size
  block?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
}

function classes({ variant = 'primary', size = 'md', block }: StyleProps, extra?: string) {
  return [styles.button, styles[variant], styles[size], block && styles.block, extra].filter(Boolean).join(' ')
}

export function Button({ variant, size, block, icon, iconRight, className, children, type = 'button', ...rest }: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes({ variant, size, block }, className)} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  )
}

export function ButtonLink({ variant, size, block, icon, iconRight, className, children, ...rest }: StyleProps & LinkProps) {
  return (
    <Link className={classes({ variant, size, block }, className)} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  )
}
