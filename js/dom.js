export const $ = id => document.getElementById(id);

export function el(className, html = '', tag = 'div') {
  const node = document.createElement(tag);
  node.className = className;
  node.innerHTML = html;
  return node;
}

// Reinicia uma animação CSS de classe.
export function replay(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}
