import type { Locale } from './catalogs';

export const photoTranslationPrompts: Record<Locale, string> = {
  ru: `Найди на приложенной фотографии новые слова и выражения на иврите. Считай слова и выражения из списка ниже знакомыми пользователю. Если на фотографии встретилась другая грамматическая форма слова из списка, пропусти её. При сравнении не учитывай огласовки и знаки препинания. Неразборчивые слова пропускай.

Ответь на русском языке. Выведи два раздела Markdown в следующем порядке.

1. «Имена собственные». Включи только новые имена собственные. Используй общепринятое русское написание имени, если оно есть, или транслитерацию.
2. «Новые слова». Включи остальные новые слова и выражения. Дай краткий перевод по контексту.

В каждом разделе выведи одну таблицу Markdown с двумя столбцами в таком порядке — «Иврит» и «Перевод». Сохраняй порядок первого появления на фотографии, а в столбце «Иврит» — написание и грамматическую форму с фотографии. Каждую форму выводи только один раз. Если для раздела нет подходящих слов, выведи таблицу без строк данных. Ответ должен содержать только заголовки разделов и таблицы.

Список знакомых слов и выражений (по одному на строку)`,

  es: `Identifica las palabras y expresiones nuevas en hebreo en la foto adjunta. Considera conocidas las palabras y expresiones de la lista de abajo. Si en la foto aparece otra forma gramatical de una palabra de la lista, omítela. Para comparar, ignora las marcas vocálicas y los signos de puntuación. Omite las palabras ilegibles.

Responde en español. Presenta dos secciones en Markdown en este orden.

1. «Nombres propios». Incluye solo los nombres propios nuevos. Usa la forma habitual del nombre en español si existe, o una transliteración.
2. «Palabras nuevas». Incluye las demás palabras y expresiones nuevas. Da una traducción breve según el contexto.

En cada sección, presenta una tabla Markdown con dos columnas en este orden — «Hebreo» y «Traducción». Mantén el orden de primera aparición en la foto y conserva la grafía y la forma gramatical de la foto en la columna «Hebreo». Incluye cada forma una sola vez. Si una sección no tiene entradas, presenta la tabla sin filas de datos. La respuesta debe contener únicamente los títulos de las secciones y las tablas.

Lista de palabras y expresiones conocidas (una por línea)`,
};
