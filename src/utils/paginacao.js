export const obterPaginaNosLinks = (links, relacao) => {

  let link = links.find(item => item?.rel === relacao);

  if (!link || typeof link.href !== 'string') return null;

  try {

    let pagina = Number(
      new URL(link.href).searchParams.get('pagina'),
    );

    return Number.isSafeInteger(pagina) && pagina > 0 ? pagina : null;
  } catch {

    return null;
  }
}
