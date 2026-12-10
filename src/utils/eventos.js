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

const textoLocal = valor => typeof valor === 'string' ? valor.trim() : '';

export const obterLocalEvento = (evento) => {
    let externo = textoLocal(evento?.localExterno);

    if (externo) return externo;

    let local = evento?.localCamara;
    let nome = textoLocal(local?.nome);

    if (nome) return nome;

    const partes = [
        local?.predio,
        local?.sala,
        local?.andar
    ]
        .map(textoLocal)
        .filter(Boolean)

    return partes.join(', ') || 'Local não informado';
}


