interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Logo({ size = 'md', className = '' }: LogoProps) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
  }

  return (
    <span className={`font-grotesk font-bold tracking-tight ${sizeClasses[size]} ${className}`}>
      <span className="text-brand-offwhite">un</span>
      <span className="text-brand-green">listd</span>
    </span>
  )
}
