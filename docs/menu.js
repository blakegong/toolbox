import { tools } from './catalog.js?v=0b424194fc09';

for (const { slug, title, description } of tools) {
  const link = document.createElement('a');
  link.href = './' + slug + '/';
  const icon = new Image();
  icon.src = link.href + 'icon.webp';
  icon.alt = '';
  const label = document.createElement('span');
  label.textContent = title;
  const detail = document.createElement('small');
  detail.textContent = description;
  label.append(detail);
  link.append(icon, label);
  document.getElementById('tools').append(link);
}
