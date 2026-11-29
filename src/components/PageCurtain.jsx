export default function PageCurtain({ stage, panels }) {
  if (stage === 'idle') return null

  return (
    <div className={`page-curtain ${stage}`} aria-hidden="true">
      {panels.map((index) => (
        <span
          className="page-curtain-panel"
          key={index}
          style={{
            '--panel-index': index,
            '--close-delay': `${index * 45}ms`,
            '--open-delay': `${(panels.length - 1 - index) * 45}ms`,
          }}
        />
      ))}
    </div>
  )
}
