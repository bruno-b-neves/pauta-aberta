// Função para converter uma data no formato 'YYYY-MM-DD' para o timestamp UTC
function converterDataParaUTC(valor) {
    // Valida se o valor é uma string no formato correto (YYYY-MM-DD)
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;

    // Divide a string em partes (ano, mês, dia) e converte para números
    const [ano, mes, dia] = valor.split('-').map(Number);
    // Valida se o ano é menor que 1 (ano inválido)
    if (ano < 1) return null;

    // Cria um objeto Date com a data fornecida, ajustando o mês (mes - 1) pois os meses em JavaScript são baseados em zero
    const data = new Date(0);
    // Define a data no objeto Date usando o método setUTCFullYear, que define o ano, mês e dia em UTC
    data.setUTCFullYear(ano, mes - 1, dia);

    // Valida se a data criada corresponde exatamente ao ano, mês e dia fornecidos (para evitar datas inválidas, como 2024-02-30)
    if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) return null;

    return data.getTime();
}

// Função para validar o período entre duas datas (dataInicio e dataFim)
export function validarPeriodo(dataInicio, dataFim) {
    // Valida se as datas de início e fim foram fornecidas e não estão vazias
    if (!dataInicio || !dataFim || String(dataInicio).trim() === '' || String(dataFim).trim() === '') {
        return 'As datas de início e fim são obrigatórias.';
    }

    // Converte as datas de início e fim para timestamps UTC usando a função converterDataParaUTC
    const inicioUTC = converterDataParaUTC(dataInicio);
    const fimUTC = converterDataParaUTC(dataFim);

    // Valida se as datas convertidas são válidas (não nulas)
    if (inicioUTC === null || fimUTC === null) {
        return 'Informe datas válidas.';
    }

    // Valida se a data de início é anterior ou igual à data de fim
    if (inicioUTC > fimUTC) {
        return 'A data inicial deve ser anterior ou igual à data final.';
    }

    // Calcula a quantidade de dias entre as datas de início e fim (dividindo a diferença em milissegundos por 86400000, que é o número de milissegundos em um dia)
    const quantidadeDias = (fimUTC - inicioUTC) / 86400000 + 1;

    // Valida se a quantidade de dias excede o limite máximo permitido (31 dias)
    if (quantidadeDias > 31) {
        return 'O período máximo permitido é de 31 dias.';
    }

    return '';
};

// Função para criar um período inicial com data de início e data de fim
export function criarPeriodoInicial(agora = new Date()) {
    // Formata a data atual (agora) para o formato 'pt-BR' com fuso horário 'America/Sao_Paulo' e extrai as partes da data (ano, mês, dia)
    const partes = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(agora);

    // Função auxiliar para obter o valor de uma parte específica da data (ano, mês ou dia) a partir das partes formatadas
    const obterParte = tipo => partes.find(parte => parte.type === tipo).value;

    // Cria a data de início no formato 'YYYY-MM-DD' usando as partes obtidas (ano, mês, dia)
    const dataInicio = `${obterParte('year')}-${obterParte('month')}-${obterParte('day')}`;

    // Cria a data de fim adicionando 6 dias à data de início (para criar um período de 7 dias) e converte para o formato 'YYYY-MM-DD'
    const fim = new Date(converterDataParaUTC(dataInicio));
    // Adiciona 6 dias à data de fim usando o método setUTCDate, que ajusta o dia do mês em UTC
    fim.setUTCDate(fim.getUTCDate() + 6);

    // Retorna um objeto contendo a data de início e a data de fim no formato 'YYYY-MM-DD'
    return {
        dataInicio,
        dataFim: fim.toISOString().slice(0, 10),
    }
}

// Função para formatar uma data e hora de evento no formato 'YYYY-MM-DDTHH:mm:ss' para o formato 'DD/MM/YYYY às HH:mm'
export const formatarDataHoraEvento = (valor) => {
    // Valida se o valor fornecido é uma string; caso contrário, retorna null
    if (typeof valor !== 'string') return null;

    //   Usa uma expressão regular para extrair as partes da data e hora do valor fornecido (ano, mês, dia, hora, minuto e segundo)
    let partes =
        /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(valor);

    // Se as partes extraídas forem nulas (ou seja, o valor não corresponde ao formato esperado), retorna null
    if (!partes) return null;

    //   Desestrutura as partes extraídas da expressão regular em variáveis separadas (data, hora, minuto e segundo), atribuindo '00' como valor padrão para o segundo caso ele não seja fornecido
    const [, data, hora, minuto, segundo = '00'] = partes;

    //   Valida se a data convertida para UTC é nula ou se a hora, minuto ou segundo estão fora dos limites válidos (hora > 23, minuto > 59, segundo > 59); caso contrário, retorna null
    if (converterDataParaUTC(data) === null || Number(hora) > 23 || Number(minuto) > 59 || Number(segundo) > 59) return null;

    //   Desestrutura a data em ano, mês e dia usando o método split para separar a string da data pelo caractere '-'
    const [ano, mes, dia] = data.split('-');

    //  Retorna a data e hora formatadas no formato 'DD/MM/YYYY às HH:mm'
    return `${dia}/${mes}/${ano} às ${hora}:${minuto}`;
}
