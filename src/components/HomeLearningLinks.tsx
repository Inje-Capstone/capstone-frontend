import { useState } from 'react'
import { Link } from 'react-router-dom'

const shortcuts = [
  { to: '/quiz', label: '오늘의 야구 퀴즈' },
  { to: '/dictionary', label: '모르는 단어 찾기' },
  { to: '/kbo', label: '우리 팀 더 알아보기' },
]

export default function HomeLearningLinks() {
  const [hoveredPath, setHoveredPath] = useState<string | null>(null)
  const [focusedPath, setFocusedPath] = useState<string | null>(null)
  const activePath = hoveredPath ?? focusedPath

  return <div className="rookie-learning" data-active={activePath !== null}
    onPointerLeave={() => setHoveredPath(null)}
    onPointerCancel={() => setHoveredPath(null)}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocusedPath(null)
    }}>
    {shortcuts.map(({ to, label }) => <Link key={to} to={to}
      data-focused={activePath === to}
      onPointerEnter={event => {
        if (event.pointerType !== 'touch') setHoveredPath(to)
      }}
      onFocus={event => {
        setFocusedPath(event.currentTarget.matches(':focus-visible') ? to : null)
      }}>
      <span className="rookie-card learning-card">
        <strong>{label} <span aria-hidden="true">↗</span></strong>
      </span>
    </Link>)}
  </div>
}
