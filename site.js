const ambientGalaxy = document.querySelector('[data-ambient]')
const motionButton = document.querySelector('[data-motion]')

if (ambientGalaxy && motionButton) {
  ambientGalaxy.zoomBy(1.035)
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const setPaused = paused => {
    ambientGalaxy.toggleAttribute('paused', paused)
    motionButton.textContent = paused ? 'Resume rotation' : 'Pause rotation'
  }

  setPaused(preference.matches)
  preference.addEventListener('change', event => setPaused(event.matches))
  motionButton.addEventListener('click', () => setPaused(!ambientGalaxy.hasAttribute('paused')))
  motionButton.hidden = false
}

const copyButton = document.querySelector('.copy')

if (copyButton && navigator.clipboard) {
  const snippet = document.querySelector('#embed-code')
  let resetLabel
  copyButton.hidden = false
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(snippet.textContent)
      copyButton.textContent = 'Copied'
    } catch {
      const selection = getSelection()
      const range = document.createRange()
      range.selectNodeContents(snippet)
      selection.removeAllRanges()
      selection.addRange(range)
      copyButton.textContent = 'Code selected'
    }
    clearTimeout(resetLabel)
    resetLabel = setTimeout(() => { copyButton.textContent = 'Copy code' }, 2000)
  })
}
