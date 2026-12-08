import { validarPeriodo } from './datas';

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

export const readQueryAgenda = query => {
    let dataInicio = query.dataInicio;
    let dataFim = query.dataFim;
    let codSituacao = query.codSituacao || '';
    let paginaTexto = query.pagina === undefined ? '1' : query.pagina;

    let values = [dataInicio, dataFim, codSituacao, paginaTexto];

    if (values.some(value => typeof value !== 'string')) {
        throw new Error('Os parâmetros da URL devem ter um único valor válido.');
    }

    let erro = validarPeriodo(dataInicio, dataFim);

    if (erro) throw new Error(erro);

    let pagina = Number(paginaTexto);

    if (!/^[1-9]\d*$/.test(paginaTexto) || !Number.isSafeInteger(pagina)) {
        throw new Error('A página da URL deve ser um inteiro positivo.');
    }

    return {
        filtros: { dataInicio, dataFim, codSituacao },
        pagina,
    }
}