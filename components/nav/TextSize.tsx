import { useEffect, useState } from 'react'

// Reading sizes for the weekly newspaper, as zoom factors.
const SIZES = [0.9, 1, 1.15, 1.3, 1.45]
const DEFAULT = 1
const KEY = 'weekly-text-size'

export default function TextSize({ className = '' }: { className?: string }) {
    const [index, setIndex] = useState(DEFAULT)

    // Restore the reader's choice after the first render, so server and client match.
    useEffect(() => {
        const saved = Number(localStorage.getItem(KEY) ?? DEFAULT)
        if (SIZES[saved]) setIndex(saved)
    }, [])

    useEffect(() => {
        document.documentElement.style.setProperty('--reader-scale', String(SIZES[index]))
    }, [index])

    const change = (step: number) => {
        const next = Math.min(SIZES.length - 1, Math.max(0, index + step))
        setIndex(next)
        localStorage.setItem(KEY, String(next))
    }

    const button = 'px-3 py-1.5 text-slate-700 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40'

    return (
        <div role="group" aria-label="Text size" className={`items-center divide-x divide-slate-300 rounded-md border border-slate-300 ${className}`}>
            <button type="button" onClick={() => change(-1)} disabled={index === 0} aria-label="Smaller text" title="Smaller text" className={`${button} text-xs`}>A−</button>
            <button type="button" onClick={() => change(1)} disabled={index === SIZES.length - 1} aria-label="Larger text" title="Larger text" className={`${button} text-base`}>A+</button>
        </div>
    )
}
