import { onStep } from '../../shared/hold.js?v=a3716c5d8b92';
import { cups } from './cups.js?v=d91b389d1193';
import { adjust, calculate, grams, STEP } from './calculator.js?v=e0402d030b6f';
import { defaults, restore, save } from './settings.js?v=389bf5cc98c7';

const byId = id => document.getElementById(id);
let state = restore(cups);

function createCard(cup) {
  const card = byId('cup-template').content.firstElementChild.cloneNode(true);
  const checkbox = card.querySelector('input');
  const minus = card.querySelector('.minus');
  const plus = card.querySelector('.plus');
  const image = card.querySelector('img');
  image.src = './cups/' + cup.id + '.webp';
  card.querySelector('.name').textContent = cup.name;
  card.querySelector('small').textContent = cup.ml + ' ml';
  minus.ariaLabel = 'Remove one ' + cup.name;
  plus.ariaLabel = 'Add one ' + cup.name;

  function select(quantity) {
    state.quantities[cup.id] = quantity;
    update();
  }
  checkbox.onchange = () => select(Number(checkbox.checked));
  onStep(minus, () => select(state.quantities[cup.id] - 1));
  onStep(plus, () => select(state.quantities[cup.id] + 1));
  byId('cups').append(card);

  return () => {
    const quantity = state.quantities[cup.id];
    checkbox.checked = quantity > 0;
    minus.disabled = quantity === 0;
    card.querySelector('output').value = quantity;
  };
}

function bindWeight(key) {
  const input = byId(key);
  const field = input.closest('.field');
  input.onfocus = () => input.select();
  input.oninput = () => {
    state[key] = input.value;
    update();
  };
  for (const direction of [-1, 1]) {
    const button = field.querySelector(direction < 0 ? '.minus' : '.plus');
    const action = direction < 0 ? 'Decrease' : 'Increase';
    button.ariaLabel = [action, input.labels[0].textContent, 'by', STEP, 'grams'].join(' ');
    onStep(button, () => {
      state[key] = adjust(state[key], direction);
      update();
    });
  }
  return () => {
    if (input.value !== state[key]) input.value = state[key];
    field.querySelector('.minus').disabled = grams(state[key]) <= STEP;
  };
}

function renderPortion(cup) {
  const segment = document.createElement('div');
  segment.style.flexGrow = cup.ml * cup.quantity;
  segment.style.backgroundColor = cup.color;
  byId('bar').append(segment);

  const row = byId('row-template').content.firstElementChild.cloneNode(true);
  const multiple = cup.quantity > 1;
  row.querySelector('i').style.backgroundColor = cup.color;
  row.querySelector('.label').textContent = cup.name + ' · ' + cup.ml + ' ml'
    + (multiple ? ' × ' + cup.quantity : '');
  const amount = cup.each < 0.05 ? '<0.1' : Number(cup.each.toFixed(1));
  row.querySelector('strong').textContent = amount + (multiple ? ' g each' : ' g');
  byId('rows').append(row);
}

function renderResults({ count, capacity, coffee, ratio, liquid, portions }) {
  byId('count').textContent = count + (count === 1 ? ' cup' : ' cups');
  byId('ratio').textContent = ratio === null ? '—' : '1:' + ratio.toFixed(1);
  byId('detail').textContent = coffee
    ? coffee + ' g dose · ' + capacity + ' ml capacity'
    : 'Enter a positive coffee dose';
  byId('bar').replaceChildren();
  const rows = byId('rows');
  rows.replaceChildren();
  if (!count) rows.textContent = 'Select at least one cup.';
  else if (!liquid) rows.textContent = 'Enter a weight greater than zero.';
  else portions.forEach(renderPortion);
}

function update(persist = true) {
  controls.forEach(render => render());
  renderResults(calculate(cups, state));
  if (persist) save(state);
}

const controls = [...cups.map(createCard), bindWeight('weight'), bindWeight('dose')];
byId('reset').onclick = () => {
  state = defaults(cups, true);
  update();
};
update(false);
