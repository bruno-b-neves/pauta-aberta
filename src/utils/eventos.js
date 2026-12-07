export const obterTituloEvento = (evento) => {
    let descricao = typeof evento.descricao === 'string'
        ? evento.descricao : '';

    let primeiraLinha = descricao
        .split(/\r\n|\r|\n/)
        .map(linha => linha.trim())
        .find(linha => linha !== '');

    if (primeiraLinha) return primeiraLinha;

    let tipo = typeof evento.descricaoTipo === 'string'
        ? evento.descricaoTipo.trim() : '';

    return `${tipo || 'Evento público'} - ${evento.id}`;
}


