(function () {
  const $ = (id) => document.getElementById(id);
  function set(open) {
    $('stage').classList.toggle('is-open', open);
    $('card').inert = !open;
    $('seal').disabled = open;
    $('open').hidden = open;
    $('after').hidden = !open;
    (open ? $('card') : $('open')).focus({ preventScroll: true });
  }
  $('open').addEventListener('click', () => set(true));
  $('seal').addEventListener('click', () => set(true));
  $('replay').addEventListener('click', () => set(false));
})();
