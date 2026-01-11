import { useRef, useCallback } from 'react'

export const LinkButton = ({
  href,
  children,
  className = '',
  ripple = false,
  ...props
}) => {
  const spanRef = useRef(null)

  const handleMouseMove = useCallback(
    e => {
      if (!ripple || !spanRef.current) return
      const rect = e.currentTarget.getBoundingClientRect()
      spanRef.current.style.top = `${e.clientY - rect.top}px`
      spanRef.current.style.left = `${e.clientX - rect.left}px`
    },
    [ripple]
  )

  return (
    <a
      href={href}
      className={className}
      onMouseMove={handleMouseMove}
      {...props}
    >
      {children}
      {ripple && <span ref={spanRef} />}
    </a>
  )
}
