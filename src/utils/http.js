// Função para calcular o tempo de espera com base no valor do cabeçalho "Retry-After" da resposta HTTP
export const calcularEsperaRetryAfter = (valor, agora = Date.now()) => {
    const PADRAO_INVALIDO = 60_000; // 60 segundos em milissegundos


    if (valor == null) return PADRAO_INVALIDO; // Retorna o padrão se o valor for nulo ou indefinido

    let texto = String(valor).trim();

    if (!texto) return PADRAO_INVALIDO; // Retorna o padrão se o valor for uma string vazia

    // 1. Inteiro não negativo em texto (rejeita negativos, decimais e não-numéricos)
    if (/^\d+$/.test(texto)) {
        let ms = Number(texto) * 1000; // Converte para milissegundos
        return Number.isFinite(ms) ? ms : PADRAO_INVALIDO; // Retorna o valor convertido ou o padrão se não for finito
    }

    if (Number.isFinite(Number(texto))) return PADRAO_INVALIDO; // Rejeita valores numéricos que não sejam inteiros não negativos

    // 2. Data HTTP (RFC 7231) em texto
    let dataAlvo = Date.parse(texto);
    if (Number.isFinite(dataAlvo) && Number.isFinite(agora)) {
        let espera = Math.max(0, dataAlvo - agora); // Calcula a diferença entre a data alvo e o momento atual

        return Number.isFinite(espera) ? espera : PADRAO_INVALIDO; // Retorna a diferença ou o padrão se não for finita
    };

    return PADRAO_INVALIDO; // Retorna o padrão se o valor não for válido
}
