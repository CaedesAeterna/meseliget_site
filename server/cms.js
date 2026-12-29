// Makes the editor (cms.php) comfortable: saving that never loses typed text,
// buttons for the text markers, rows and pictures that can be added and moved,
// photos shrunk before upload, live colours. All of it ends up in the plain form
// fields cms.php reads, so the editor also works without this file.
const all = (selector, root = document) => [...root.querySelectorAll(selector)]

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

function smallButton(text, title, onclick) {
  const b = el('button', { type: 'button', className: 'plain', textContent: text, title, onclick })
  b.setAttribute('aria-label', title)
  return b
}

const megabytes = (bytes) => Math.floor(bytes / 1048576) + ' MB'

document.documentElement.classList.add('js')

const toggle = document.querySelector('.menu-toggle')
toggle?.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', document.querySelector('.menu').classList.toggle('open'))
})

for (const f of all('form[data-confirm]')) {
  f.addEventListener('submit', (e) => {
    if (confirm(f.dataset.confirm)) dirty = false
    else e.preventDefault()
  })
}

// ---------------------------------------------------------------------------
// Saving
// ---------------------------------------------------------------------------

let dirty = false
const form = document.querySelector('form[data-save]')
const status = form?.querySelector('[data-status]')
const saveButton = form?.querySelector('.savebar button')
let preparing = 0 // photos being shrunk

function say(text, isProblem = false) {
  status.textContent = text
  status.classList.toggle('err', isProblem)
}

function touched() {
  dirty = true
  if (!preparing) say('Nem mentett módosítások')
}

const SIGNED_OUT = 'Közben lejárt a belépésed. A szöveged megvan: lépj be egy új lapon, majd gyere vissza ide, és mentsd el.'

// Keeps the session alive while a form is open. After signing in again in
// another tab the page has to use that session's token.
async function ping() {
  try {
    const s = await (await fetch('?ping=1', { cache: 'no-store' })).json()
    for (const input of all('input[name=csrf]')) input.value = s.csrf
    if (!s.in) say(SIGNED_OUT, true)
    else if (status.textContent === SIGNED_OUT) say(dirty ? 'Nem mentett módosítások' : '')
  } catch {
    // No connection right now; saving will say so if it matters.
  }
}

function showErrors(errors) {
  for (const p of all('.problem:not(.contrast)', form)) p.remove()
  for (const f of all('.field.bad', form)) f.classList.remove('bad')
  for (const [name, text] of Object.entries(errors)) {
    const field = form.querySelector(`[data-field="${name}"]`)
    field?.classList.add('bad')
    field?.append(el('p', { className: 'problem', textContent: text }))
  }
  form.querySelector('.field.bad')?.scrollIntoView({ block: 'center' })
}

// What the server would refuse is said here, before a long upload.
function uploadProblem(files) {
  const max = form.dataset
  const big = files.find((f) => f.size > max.maxFile)
  if (big) return `„${big.name}” túl nagy: egy fájl legfeljebb ${megabytes(max.maxFile)} lehet.`
  if (files.length > max.maxFiles) return `Egyszerre legfeljebb ${max.maxFiles} fájl tölthető fel, most ${files.length} van kiválasztva. Mentsd el két részletben.`
  const total = files.reduce((sum, f) => sum + f.size, 0)
  if (total + 200000 > max.maxPost) return `A kiválasztott fájlok együtt túl nagyok: egyszerre legfeljebb ${megabytes(max.maxPost)} tölthető fel. Mentsd el két részletben.`
  return ''
}

function save() {
  const files = all('input[type=file]', form).flatMap((input) => [...input.files])
  const problem = uploadProblem(files)
  if (problem) return say(problem, true)

  const data = new FormData(form)
  data.append('js', '1')
  data.append('nfiles', files.length)
  const failed = (text) => {
    saveButton.disabled = false
    say(text, true)
  }
  const request = new XMLHttpRequest() // fetch can't tell how far an upload is
  request.open('POST', form.action)
  request.responseType = 'json'
  request.upload.onprogress = (e) => {
    if (files.length) say(`Feltöltés: ${Math.round((100 * e.loaded) / e.total)}%`)
  }
  request.onerror = () => failed('Nincs kapcsolat a szerverrel. A szöveged megvan: próbáld újra.')
  request.onload = () => {
    const answer = request.response
    if (answer?.go) {
      dirty = false
      location.href = answer.go
    } else if (answer?.message) {
      form.elements.mark.value = answer.mark
      for (const input of all('input[name=csrf]')) input.value = answer.csrf
      showErrors(answer.errors)
      failed(answer.message)
    } else if (answer?.in === false) {
      failed(SIGNED_OUT)
    } else {
      failed('A szerver váratlan választ adott, nem biztos, hogy elmentette. Nézd meg egy új lapon, mielőtt újra próbálod.')
    }
  }
  saveButton.disabled = true
  say('Mentés…')
  request.send(data)
}

if (form) {
  form.addEventListener('input', touched)
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    if (preparing) say('Még egy pillanat: a képek előkészítése tart.')
    else if (!saveButton.disabled) save()
  })
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      form.requestSubmit()
    }
  })
  addEventListener('beforeunload', (e) => {
    if (dirty) e.returnValue = 'x' // the browser asks in its own words
  })
  setInterval(ping, 5 * 60 * 1000)
  addEventListener('focus', ping)

  all('textarea', form).forEach(growing)
  all('[data-blocks]', form).forEach(textButtons)
  all('[data-rows]', form).forEach(addableRows)
  all('[data-order]', form).forEach((list) => [...list.children].forEach((row) => rowButtons(row, false)))
  all('input[type=file]', form).forEach(filePicker)
  all('[data-color]', form).forEach(colorField)
}

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------

function growing(area) {
  const grow = () => {
    if (area.scrollHeight > area.clientHeight) area.style.height = area.scrollHeight + 4 + 'px'
  }
  area.addEventListener('input', grow)
  grow()
}

// Replace part of the text the way typing would, so Ctrl+Z still works.
function put(area, from, to, text) {
  area.focus()
  area.setSelectionRange(from, to)
  if (!document.execCommand('insertText', false, text)) {
    area.setRangeText(text, from, to, 'end')
    area.dispatchEvent(new Event('input', { bubbles: true }))
  }
}

// Give the selected lines a marker, or take it away if they all have it.
function markLines(area, mark) {
  const from = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1
  const end = area.value.indexOf('\n', area.selectionEnd)
  const to = end < 0 ? area.value.length : end
  const lines = area.value.slice(from, to).split('\n')
  const marked = lines.every((l) => l.startsWith(mark))
  const bare = lines.map((l) => l.replace(/^(## |-- |\* |- |• )/, ''))
  put(area, from, to, bare.map((l) => (marked || (!l && lines.length > 1) ? l : mark + l)).join('\n'))
}

function wrap(area, before, after, placeholder) {
  const { selectionStart: from, selectionEnd: to } = area
  const text = area.value.slice(from, to).trim() || placeholder
  put(area, from, to, before + text + after)
  return from + before.length + text.length
}

function textButtons(area) {
  area.before(
    el(
      'div',
      { className: 'texttools' },
      smallButton('Alcím', 'Alcím', () => markLines(area, '## ')),
      smallButton('• Lista', 'Felsorolás', () => markLines(area, '- ')),
      smallButton('Kiemelt', 'Kiemelt bekezdés', () => markLines(area, '* ')),
      smallButton('Aláírás', 'Aláírás', () => markLines(area, '-- ')),
      smallButton('Félkövér', 'Félkövér', () => wrap(area, '**', '**', 'fontos')),
      smallButton('Link', 'Hivatkozás', () => {
        const end = wrap(area, '[', '](https://)', 'felirat')
        area.setSelectionRange(end + 2, end + 10) // the address is typed or pasted next
      }),
    ),
  )
}

// ---------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------

function rowButtons(row, removable) {
  const move = (button, other, place) => {
    if (!other) return
    other[place](row)
    button.focus()
    touched()
  }
  const up = smallButton('↑', 'Előrébb', () => move(up, row.previousElementSibling, 'before'))
  const down = smallButton('↓', 'Hátrébb', () => move(down, row.nextElementSibling, 'after'))
  const tools = el('span', { className: 'rowtools' }, up, down)
  if (removable) {
    tools.append(
      smallButton('✕', 'Sor törlése', () => {
        row.remove()
        touched()
      }),
    )
  }
  row.append(tools)
}

// The server always draws one empty row at the end; it is also the pattern for
// the rows added here.
function addableRows(list) {
  const pattern = list.lastElementChild.cloneNode(true)
  for (const row of list.children) rowButtons(row, true)
  const add = smallButton('＋ ' + list.dataset.rows, list.dataset.rows, () => {
    const row = pattern.cloneNode(true)
    list.append(row)
    rowButtons(row, true)
    all('textarea', row).forEach(growing)
    row.querySelector('input').focus()
  })
  add.classList.add('add')
  list.after(add)
}

// ---------------------------------------------------------------------------
// Pictures and documents
// ---------------------------------------------------------------------------

// The files chosen so far, each with a preview and a text, below the button.
function filePicker(input) {
  const list = el('ul', { className: 'rows ' + (input.dataset.max ? 'pictures' : 'files') })
  input.closest('.pick').after(list)
  let chosen = [] // [{ file, row }]

  const update = () => {
    const files = new DataTransfer()
    for (const c of chosen) files.items.add(c.file)
    input.files = files.files
    list.replaceChildren(...chosen.map((c) => c.row))
  }

  const addRow = (file) => {
    const one = { file }
    const shown = input.dataset.max
      ? el('img', { src: URL.createObjectURL(file), alt: '' })
      : el('span', { textContent: 'Új PDF' })
    one.row = el('li', { className: 'new' }, shown)
    if (input.dataset.text) {
      const isPicture = Boolean(input.dataset.max)
      const text = el('input', {
        type: 'text',
        name: input.dataset.text,
        placeholder: isPicture ? 'Mi látszik a képen?' : 'A dokumentum neve',
        value: isPicture ? '' : file.name.replace(/\.pdf$/i, '').replace(/_/g, ' '),
      })
      text.setAttribute('aria-label', isPicture ? 'A kép leírása' : 'A dokumentum neve')
      one.row.append(text)
    }
    one.row.append(
      smallButton('✕ Mégsem', 'Mégsem töltöm fel', () => {
        chosen = chosen.filter((c) => c !== one)
        update()
      }),
    )
    chosen.push(one)
  }

  input.addEventListener('change', async () => {
    const files = [...input.files]
    if (!files.length) return update() // cancelled: the earlier choice stays
    if (!input.multiple) chosen = []
    preparing++
    say('Képek előkészítése…')
    const unreadable = []
    for (const file of files) {
      try {
        addRow(input.dataset.max ? await shrunk(file, Number(input.dataset.max)) : file)
      } catch {
        unreadable.push(file.name)
      }
    }
    preparing--
    update()
    touched()
    if (unreadable.length) say(`Ezt a böngésző nem tudja megnyitni: ${unreadable.join(', ')}. Mentsd el JPG-ként, és azt válaszd ki.`, true)
  })
}

// A photo as it should go on the site: at most `max` pixels on its longer side.
// JPEGs are always drawn anew, because the original usually tells where it was
// taken. Small PNG and WebP pictures (logos) stay as they are.
async function shrunk(file, max) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const isJpeg = file.type === 'image/jpeg'
  if (!isJpeg && scale === 1 && file.size < 2000000) return file

  const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) })
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const type = isJpeg || isOpaque(context, canvas) ? 'image/jpeg' : 'image/png'
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.86))
  return new File([blob], file.name.replace(/\.\w+$/, '') + (type === 'image/jpeg' ? '.jpg' : '.png'), { type })
}

function isOpaque(context, canvas) {
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return false
  return true
}

// ---------------------------------------------------------------------------
// Colours
// ---------------------------------------------------------------------------

function hexColor(text) {
  const v = text.trim().toLowerCase().replace(/^#?/, '#')
  if (/^#[0-9a-f]{6}$/.test(v)) return v
  return /^#[0-9a-f]{3}$/.test(v) ? '#' + [...v.slice(1)].map((c) => c + c).join('') : ''
}

// Contrast of two colours as WCAG defines it: 1 (same) to 21 (black on white).
function contrast(a, b) {
  const light = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function colorField(input) {
  const original = input.dataset.color
  const picker = el('input', { type: 'color' })
  picker.setAttribute('aria-label', 'Szín választása')
  const warning = el('p', { className: 'problem contrast', textContent: 'Ezen a színen nehéz elolvasni a szöveget. Válassz egy világosabbat vagy sötétebbet.' })
  const show = () => {
    const color = hexColor(input.value) || original
    picker.value = color
    warning.hidden = contrast(color, input.dataset.text) >= Math.min(4.5, contrast(original, input.dataset.text))
    previewTheme()
  }
  picker.addEventListener('input', () => {
    input.value = picker.value
    show()
  })
  input.addEventListener('input', show)
  const reset = smallButton('Eredeti', 'Vissza az eredeti színre', () => {
    input.value = ''
    touched()
    show()
  })
  const row = el('div', { className: 'color' })
  input.replaceWith(row)
  row.append(picker, input, reset)
  row.after(warning)
  show()
}

// The preview is the site itself in a frame; it offers a function for this
// (src/lib/theme.ts).
function previewTheme() {
  const frame = document.querySelector('[data-theme-preview]')
  if (!frame) return
  const theme = {}
  for (const input of all('[data-color]')) theme[input.closest('[data-field]').dataset.field] = hexColor(input.value)
  const paint = () => frame.contentWindow.previewTheme?.(theme)
  paint()
  frame.onload = paint
}

// ---------------------------------------------------------------------------
// The copy in the repository
// ---------------------------------------------------------------------------

// GitHub fetches the content on a schedule, and may stop doing so without telling
// anyone. So the first page compares the two and says how things stand.
async function showBackup(line) {
  const repo = line.dataset.backup
  const saves = line.dataset.saves.split(' ').map((at) => Date.parse(at)) // oldest first
  const last = saves.at(-1)
  let text = 'most nem lehet ellenőrizni.'
  let isStuck = false
  try {
    const file = await fetch(`https://raw.githubusercontent.com/${repo}/main/server/media/manifest.json?t=${Date.now()}`)
    const copied = Date.parse((await file.json()).updatedAt)
    // The oldest save it lacks. The history notes a save a moment after the content does.
    const missing = saves.find((at) => at > copied + 5000) ?? last
    if (last === copied) {
      text = 'naprakész.'
    } else if (last > copied && Date.now() - missing < 2 * 86400000) {
      text = 'a legutóbbi mentés még nincs benne, de néhány órán belül magától bekerül.'
    } else {
      text = 'elakadt, a legutóbbi mentések nincsenek benne. Az oldal ettől még jól működik, de szólj a fejlesztőnek. '
      isStuck = true
    }
  } catch {
    // GitHub can't be reached from here, or the file is not where it was.
  }
  line.append('Biztonsági másolat a GitHubon: ' + text)
  if (isStuck) {
    line.className = 'message err'
    const href = `https://github.com/${repo}/actions/workflows/sync-content.yml`
    line.append(el('a', { href, target: '_blank', rel: 'noopener', textContent: 'Megnyitás ↗' }))
  }
  line.hidden = false
}

all('[data-backup]').forEach(showBackup)
