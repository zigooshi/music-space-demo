// Option 1 extraction: keep the complete dialogue workspace and remove the comparison shell.
(() => {
  const shell = document.querySelector('.phone');
  shell.classList.add('companion-version', 'workspace-enabled');
  shell.classList.remove('playlist-version', 'voice-version', 'player-legacy', 'voice-directions-visible');
  shell.dataset.experience = 'dialogue-only';

  document.querySelectorAll('.version-notes, .version-switcher, .voice-legacy-toggle, .voice-dock').forEach(node => node.remove());
  document.body.classList.add('dialogue-only');
})();
