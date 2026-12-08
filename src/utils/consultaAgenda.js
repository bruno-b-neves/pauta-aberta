export const criarQueryAgenda = (filtros, pagina) => {
    let query = {
        'dataInicio': filtros.dataInicio,
        'dataFim': filtros.dataFim,
        'pagina': pagina
    }

    if (filtros.codSituacao !== '') {
        query.codSituacao = filtros.codSituacao;
    }

    return query;
}