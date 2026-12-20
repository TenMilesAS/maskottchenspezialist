const menu = document.querySelector('.mobile')
const nav = document.querySelector('#nav')
const groups = nav.querySelectorAll('details')
const form = document.querySelector('#kontakt form')
const statusText = document.querySelector('#kontakt .status')

function closeNav() {
  menu.setAttribute('aria-expanded', 'false')
  groups.forEach(group => group.open = false)
}

menu.addEventListener('click', () => {
  if (menu.getAttribute('aria-expanded') === 'true') closeNav()
  else menu.setAttribute('aria-expanded', 'true')
})

groups.forEach(group => {
  group.addEventListener('toggle', () => {
    if (group.open) groups.forEach(other => {
      if (other !== group) other.open = false
    })
  })
})

document.addEventListener('click', e => {
  if (!e.target.closest('.bar') || e.target.closest('nav a')) closeNav()
})
document.addEventListener('focusin', e => {
  if (!e.target.closest('.bar')) closeNav()
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const open = nav.querySelector('details[open]')
  if (open) {
    open.open = false
    open.querySelector('summary').focus()
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    closeNav()
    menu.focus()
  }
})
matchMedia('(max-width: 960px)').addEventListener('change', closeNav)

document.querySelectorAll('[data-open]').forEach(trigger => {
  const dialog = document.getElementById(trigger.dataset.open)
  trigger.setAttribute('aria-haspopup','dialog')
  trigger.addEventListener('click', () => {
    const fromMenu = menu.getAttribute('aria-expanded') === 'true'
    closeNav()
    if (fromMenu) menu.focus()
    if (dialog.id === 'kontakt' && form.hidden) {
      form.hidden = false
      statusText.textContent = ''
    }
    dialog.showModal()
    dialog.querySelector('video')?.play().catch(() => {})
  })
})
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => {
    const video = dialog.querySelector('video')
    if (video) {
      video.pause()
      video.currentTime = 0
    }
  })
})

const files = form.elements.anhang
const filenames = document.getElementById('dateinamen')
const sendButton = form.querySelector('[type=submit]')
const buttonLabel = sendButton.innerHTML
const messages = {
  name: 'Bitte geben Sie Ihren Namen ein.',
  email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  organisation: 'Bitte geben Sie den Namen Ihres Unternehmens oder Vereins ein.',
  menge: 'Bitte geben Sie eine ganze Zahl ab 1 ein.',
  termin: 'Bitte geben Sie ein gültiges Datum ein.',
  anhang: 'Bitte wählen Sie JPG-, PNG- oder PDF-Dateien mit jeweils höchstens 10 MB aus.'
}
function validate(field) {
  field.setCustomValidity('')
  const badFile = field === files && [...files.files].some(file => file.size > 10000000 || !/\.(jpe?g|png|pdf)$/i.test(file.name))
  if (badFile || !field.validity.valid || field.required && !field.value.trim()) {
    field.setCustomValidity(messages[field.name] || 'Bitte überprüfen Sie Ihre Eingabe.')
    return false
  }
  return true
}
files.addEventListener('change', () => {
  filenames.textContent = [...files.files].map(file => file.name).join(', ') || 'Keine Datei ausgewählt'
  validate(files)
  files.reportValidity()
})
form.addEventListener('input', e => e.target.setCustomValidity(''))
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (sendButton.disabled) return
  for (const field of form.querySelectorAll('input:not([type=hidden]),textarea,select')) {
    if (!validate(field)) {
      field.reportValidity()
      return
    }
  }
  sendButton.disabled = true
  sendButton.textContent = 'Wird gesendet …'
  statusText.textContent = ''
  const body = new FormData(form)
  if (!files.files.length) body.delete('anhang')
  try {
    const response = await fetch(form.action, {method: 'POST', body, headers: {Accept:'application/json'}})
    if (!response.ok) throw new Error()
    form.reset()
    filenames.textContent = 'Keine Datei ausgewählt'
    form.hidden = true
    statusText.textContent = 'Vielen Dank für Ihre Anfrage! Wir melden uns bei Ihnen.'
  } catch {
    statusText.textContent = 'Der Versand konnte nicht bestätigt werden. Bitte versuchen Sie es erneut oder schreiben Sie uns an hei@maskotspesialisten.no.'
    statusText.scrollIntoView({block:'nearest'})
  } finally {
    sendButton.disabled = false
    sendButton.innerHTML = buttonLabel
  }
})
if (location.hash === '#kontakt') document.querySelector('[data-open="kontakt"]').click()
