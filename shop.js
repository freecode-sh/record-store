// Artist, album title, genre, price in USD, sleeve colors and artwork.
const albums = [
  ['Mira Vale', 'Sun Cycle', 'Jazz', 28, '#f55428', '#441c15', 'sun'],
  ['Echo Lake', 'Low Tide', 'Ambient', 32, '#2725a4', '#d8ecfa', 'waves'],
  ['Kit West', 'Off Hours', 'House', 24, '#f8baca', '#b02213', 'dots'],
  ['Soft Meter', 'Shift', 'Electronic', 30, '#101812', '#c1f751', 'lines'],
  ['North Window', 'Return', 'Ambient', 26, '#fbde69', '#812b28', 'waves'],
  ['Mono Bloom', 'Delay', 'Electronic', 29, '#533065', '#ff913c', 'dots'],
  ['Una Bell', 'Night Swim', 'Jazz', 35, '#17162d', '#ef9dcb', 'sun'],
  ['Dust Dial', 'Sunday', 'House', 22, '#b1eef3', '#192b63', 'lines'],
]
const inbox = 'orders@looproom.example'
const get = (id) => document.getElementById(id)
const bag = new Map()
const dialog = document.querySelector('dialog')
let filter = 'All'

function art(style) {
  const shapes = {
    sun: (i) => '<circle cx="56" cy="54" r="' + (37 - i * 2.2) + '" stroke-width="1.2"/>',
    waves: (i) =>
      '<path d="M-5 ' +
      (i * 2 + 48) +
      'Q32 ' +
      (i * 2 + 10) +
      ' 54 ' +
      (i * 2 + 43) +
      'T105 ' +
      (i * 2 + 38) +
      '" stroke-width="1.25"/>',
    dots: (i) =>
      '<circle fill="currentColor" cx="' +
      (15 + (i % 4) * 23) +
      '" cy="' +
      (30 + Math.floor(i / 4) * 16) +
      '" r="' +
      (4 + (i % 4) * 1.8) +
      '"/>',
    lines: (i) =>
      '<ellipse cx="50" cy="52" rx="19" ry="39" transform="rotate(' +
      i * 11 +
      ' 50 52)" stroke-width=".8"/>',
  }
  return (
    '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true">' +
    Array.from({ length: 16 }, (_, i) => shapes[style](i)).join('') +
    '</svg>'
  )
}

function button(text, label, action) {
  const el = document.createElement('button')
  el.textContent = text
  el.setAttribute('aria-label', label)
  el.onclick = action
  return el
}

function change(album, delta) {
  const count = (bag.get(album) || 0) + delta
  if (count) bag.set(album, count)
  else bag.delete(album)
  get('count').textContent = Array.from(bag.values()).reduce((a, b) => a + b, 0)
  if (dialog.open) showBag()
}

function showBag() {
  const items = get('items')
  items.replaceChildren()
  let total = 0
  const list = []
  for (const [album, count] of bag) {
    const [artist, title, , price] = album
    const row = document.createElement('div')
    row.className = 'line'
    row.innerHTML = '<div></div><div class="controls"></div>'
    row.firstChild.textContent = artist + ' — ' + title
    row.lastChild.append(
      button('−', 'Remove ' + title, () => change(album, -1)),
      String(count),
      button('+', 'Add ' + title, () => change(album, 1)),
    )
    row.append('$' + price * count)
    items.append(row)
    total += price * count
    list.push(count + ' × ' + artist + ' — ' + title)
  }
  get('total').textContent = total ? 'Total $' + total : 'Your bag is empty.'
  get('checkout').hidden = !total
  get('email').href =
    'mailto:' +
    inbox +
    '?subject=Record%20hold&body=' +
    encodeURIComponent('Please hold these records for pickup:\n' + list.join('\n'))
  if (!dialog.open) dialog.showModal()
}

function render() {
  get('records').replaceChildren()
  const matches = albums.filter((album) => filter === 'All' || album[2] === filter)
  if (get('sort').value === 'price') matches.sort((a, b) => a[3] - b[3])
  if (get('sort').value === 'name') matches.sort((a, b) => a[0].localeCompare(b[0]))
  for (const album of matches) {
    const [artist, title, genre, price, bg, fg, style] = album
    const card = document.createElement('article')
    card.innerHTML =
      '<div class="cover"><b></b><small></small></div><span class="genre"></span><div class="line"><div><h2></h2><p></p></div></div>'
    const cover = card.firstChild
    cover.style.setProperty('--bg', bg)
    cover.style.setProperty('--fg', fg)
    cover.querySelector('b').textContent = title
    cover.querySelector('small').textContent = artist
    cover.insertAdjacentHTML('afterbegin', art(style))
    card.querySelector('.genre').textContent = genre + ' / LP'
    card.querySelector('h2').textContent = artist
    card.querySelector('p').textContent = title + ' · $' + price
    card.lastChild.append(button('+', 'Add ' + title + ' to bag', () => change(album, 1)))
    get('records').append(card)
  }
}
const nav = document.querySelector('nav')
for (const genre of new Set(['All', ...albums.map((a) => a[2])])) {
  const tab = button(genre, genre, () => {
    filter = genre
    for (const el of nav.children) el.setAttribute('aria-pressed', String(el === tab))
    render()
  })
  tab.setAttribute('aria-pressed', String(genre === filter))
  nav.append(tab)
}
get('bag').onclick = showBag
get('sort').onchange = render
render()
