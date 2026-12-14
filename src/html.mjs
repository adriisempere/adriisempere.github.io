const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ENTIDADES[c]);

class Html {
  constructor(texto) {
    this.texto = texto;
  }
  toString() {
    return this.texto;
  }
}
export const crudo = (texto) => new Html(texto);

function pintar(v) {
  if (v instanceof Html) return v.texto;
  if (Array.isArray(v)) return v.map(pintar).join('');
  return v === undefined || v === null || v === false ? '' : esc(v);
}

// Todo lo interpolado se escapa, salvo que ya sea Html.
export const html = (partes, ...valores) => crudo(String.raw({ raw: partes }, ...valores.map(pintar)));
