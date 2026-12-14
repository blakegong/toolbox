// Keep native clicks for taps, keyboard activation and assistive technology.
export function onStep(button, step) {
  let timer;
  let repeated = false;

  function stop() {
    clearTimeout(timer);
  }

  function repeat() {
    if (button.disabled || !button.isConnected) return;
    repeated = true;
    step();
    timer = setTimeout(repeat, 160);
  }

  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stop();
    repeated = false;
    timer = setTimeout(repeat, 450);
  });
  // Touch devices may keep delivering events after a finger leaves the button.
  button.addEventListener('pointermove', event => {
    if (!event.buttons) return;
    const box = button.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) {
      stop();
      repeated = true;
    }
  });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, stop);
  }
  window.addEventListener('blur', stop);
  window.addEventListener('pagehide', stop);
  button.onclick = event => {
    stop();
    if (!repeated || event.detail === 0) step();
    repeated = false;
  };
}
