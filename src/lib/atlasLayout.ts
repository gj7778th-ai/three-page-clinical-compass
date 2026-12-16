/** Browser-only DOM formatting; keeps the supplied clinical wording and image URLs unchanged. */
export function formatAtlas(root: HTMLElement) {
  const nodes = Array.from(root.children);
  for (const node of nodes) {
    if (node.tagName !== 'FIGURE' || !node.parentElement || node.closest('.atlas-pair')) continue;
    const group = document.createElement('div');
    group.className = 'atlas-pair';
    node.before(group);
    group.append(node);
    let next = group.nextElementSibling;
    if (next?.tagName === 'FIGURE') {
      group.append(next);
      next = group.nextElementSibling;
    }
    // The PDF export sometimes combines both labels into one heading. Keep that
    // caption across the pair rather than inventing a label for either picture.
    if (next && /^H[1234]$/.test(next.tagName) && next.textContent && next.textContent.length < 180) {
      const after = next.nextElementSibling;
      if (after?.tagName === 'P' || after?.tagName === 'TABLE') {
        const caption = document.createElement('div');
        caption.className = 'atlas-caption';
        group.append(caption);
        caption.append(next, after);
      }
    }
    for (const image of group.querySelectorAll('img')) {
      image.removeAttribute('style');
      if (!image.alt) image.alt = group.querySelector('.atlas-caption')?.textContent?.trim().slice(0, 180) || 'Clinical teaching plate';
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', `Enlarge ${image.alt}`);
    }
  }
}