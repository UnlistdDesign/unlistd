'use client'

import { useState, useEffect } from 'react'

interface CountdownTimerProps {
  endDate: Date | string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function CountdownTimer({ endDate, className = '', size = 'md' }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  })

  useEffect(() => {
    const end = new Date(endDate).getTime()

    const tick = () => {
      const now = Date.now()
      const diff = end - now

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true })
        return
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds, expired: false })
    }

    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [endDate])

  if (timeLeft.expired) {
    return (
      <span className={`text-red-400 font-medium ${className}`}>
        Auction Ended
      </span>
    )
  }

  const isUrgent = timeLeft.days === 0 && timeLeft.hours < 6

  const sizeClasses = {
    sm: 'text-xs gap-1.5',
    md: 'text-sm gap-2',
    lg: 'text-base gap-3',
  }

  const blockSizeClasses = {
    sm: 'min-w-[32px]',
    md: 'min-w-[44px]',
    lg: 'min-w-[56px]',
  }

  const numberSizeClasses = {
    sm: 'text-sm font-bold',
    md: 'text-lg font-bold',
    lg: 'text-2xl font-bold',
  }

  const labelSizeClasses = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
  }

  return (
    <div className={`flex items-center ${sizeClasses[size]} ${className}`}>
      {[
        { value: timeLeft.days, label: 'D' },
        { value: timeLeft.hours, label: 'H' },
        { value: timeLeft.minutes, label: 'M' },
        { value: timeLeft.seconds, label: 'S' },
      ].map(({ value, label }, idx) => (
        <div key={label} className="flex items-center gap-1.5">
          <div className={`${blockSizeClasses[size]} text-center`}>
            <div className={`${numberSizeClasses[size]} ${isUrgent ? 'text-red-400' : 'text-brand-offwhite'} font-grotesk tabular-nums`}>
              {String(value).padStart(2, '0')}
            </div>
            <div className={`${labelSizeClasses[size]} text-brand-secondary uppercase tracking-wider`}>{label}</div>
          </div>
          {idx < 3 && (
            <span className={`${isUrgent ? 'text-red-400' : 'text-brand-secondary'} ${numberSizeClasses[size]} leading-none pb-4`}>:</span>
          )}
        </div>
      ))}
    </div>
  )
}
