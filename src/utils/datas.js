function converterDataParaUTC(valor) {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;

    const [ano, mes, dia] = valor.split('-').map(Number);
    if (ano < 1) return null;

    const data = new Date(0);
    data.setUTCFullYear(ano, mes - 1, dia);

    if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) return null;

    return data.getTime();
}

export function validarPeriodo(dataInicio, dataFim) {
    if (!dataInicio || !dataFim || String(dataInicio).trim() === '' || String(dataFim).trim() === '') {
        return 'As datas de início e fim são obrigatórias.';
    }

    const inicioUTC = converterDataParaUTC(dataInicio);
    const fimUTC = converterDataParaUTC(dataFim);

    if (inicioUTC === null || fimUTC === null) {
        return 'Informe datas válidas.';
    }

    if (inicioUTC > fimUTC) {
        return 'A data inicial deve ser anterior ou igual à data final.';
    }

    const quantidadeDias = (fimUTC - inicioUTC) / 86400000 + 1;

    if (quantidadeDias > 31) {
        return 'O período máximo permitido é de 31 dias.';
    }

    return '';
}