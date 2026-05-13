/*
 * Stub do @google/dscc para preview local.
 *
 * Quando MOCK=1 e passado no build, o webpack troca o pacote real por este
 * arquivo. A funcao subscribeToData le os dados do `window.__GUIMA_MOCK__`
 * que o HTML wrapper injeta antes do bundle.
 *
 * Nao usar em producao. So existe para o `npm run preview`.
 */

export const objectTransform = 'objectTransform';
export const tableTransform = 'tableTransform';

export function subscribeToData(callback) {
  const fire = () => {
    const data = window.__GUIMA_MOCK__ || {
      tables: {},
      style: {},
      fields: {},
      interactions: {},
    };
    callback(data);
  };
  if (window.__GUIMA_MOCK_READY__) {
    fire();
  } else {
    // Aguarda o HTML wrapper popular __GUIMA_MOCK__
    window.addEventListener('guima-mock-ready', fire, { once: true });
  }
}

export default { subscribeToData, objectTransform, tableTransform };
