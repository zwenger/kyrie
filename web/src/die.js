export function renderDie(element, value) {
  element.textContent = value ?? '–'
  element.setAttribute('aria-label', value ? `Die shows ${value}` : 'Die not rolled yet')
}
