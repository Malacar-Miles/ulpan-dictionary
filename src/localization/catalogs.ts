export type Locale = 'ru' | 'es';

type Messages = {
  printSelected: (count: number) => string;
  selectForPrint: (word: string) => string;
  selectSection: string;
  deselectSection: string;
  printPreview: string;
  clearPrintSelection: string;
  printAction: string;
  printExpand: string;
  printClose: string;
  printHint: string;
  printFontsLoading: string;
  printFontsError: string;
  loading: string;
  loadError: string;
  retry: string;
  root: string;
  rootUnlisted: string;
  pageTitle: string;
  brand: string;
  dictionary: string;
  backToTop: string;
  introduction: string;
  searchLabel: string;
  clearSearch: string;
  searchPlaceholder: string;
  searchHint: string;
  niqqud: string;
  handwriting: string;
  handwritingShort?: string;
  translation: string;
  translationShort?: string;
  revealTranslation: string;
  language: string;
  dictionaryViews: string;
  byTopicShort: string;
  byDateShort: string;
  byDateAdded: string;
  allBinyanim: string;
  binyan: string;
  allTopics: string;
  allWords: string;
  found: string;
  withoutNiqqud: string;
  withNiqqud: string;
  emptyTitle: string;
  searchFallbackNotice: string;
  emptyHint: string;
  resetSearch: string;
  footer: string;
  copyPhotoPrompt: string;
  photoPromptCopied: string;
  photoPromptCopyUnconfirmed: string;
  records: (count: number, date: string) => string;
};

export const catalogs: Record<Locale, Messages> = {
  ru: {
    printSelected: (count) => `Выбрано: ${count}`,
    selectForPrint: (word) => `Выбрать для печати: ${word}`,
    selectSection: 'Выбрать все',
    deselectSection: 'Снять выбор',
    printPreview: 'Предпросмотр печати',
    clearPrintSelection: 'Очистить выбор',
    printAction: 'Печать / Сохранить PDF',
    printExpand: 'Развернуть все карточки',
    printClose: 'Закрыть',
    printHint: 'A4 · 5 колонок. В окне печати выберите масштаб 100%.',
    printFontsLoading: 'Подготовка шрифтов…',
    printFontsError: 'Не удалось загрузить шрифт. Попробуй ещё раз или отключи пропись.',

    loading: 'Загрузка словаря…',
    loadError: 'Не удалось загрузить словарь. Проверь подключение и попробуй ещё раз.',
    retry: 'Повторить',
    root: 'корень:',
    rootUnlisted: 'не указан',
    pageTitle: 'Словарь ульпана',
    brand: 'УЛЬПАН',
    dictionary: 'СЛОВАРЬ',
    backToTop: 'Словарь ульпана, наверх',
    introduction:
      'Здесь собраны слова, которые наша группа проходила на занятиях или в упражнениях из домашнего задания. Я добавляю их вручную после каждого занятия, поэтому каких-то слов может не хватать. Просьба писать мне об ошибках в словах и любых проблемах с сайтом.',
    searchLabel: 'Поиск по словарю',
    clearSearch: 'Очистить поиск',
    searchPlaceholder: 'Поиск на русском или иврите',
    searchHint: 'ИВРИТ · ПРОИЗНОШЕНИЕ · ПЕРЕВОД',
    niqqud: 'Никуд',
    handwriting: 'Пропись',
    translation: 'Перевод',
    revealTranslation: 'Показать перевод на 5 секунд',
    language: 'Язык интерфейса',
    dictionaryViews: 'Просмотр словаря',
    byTopicShort: 'По темам',
    byDateShort: 'По дате',
    byDateAdded: 'По дате добавления',
    allBinyanim: 'Все',
    binyan: 'Биньян',
    allTopics: 'Все темы',
    allWords: 'Все слова',
    found: 'Найдено:',
    withoutNiqqud: 'Без никуд:',
    withNiqqud: 'С никудом:',
    emptyTitle: 'Ничего не нашлось',
    searchFallbackNotice: 'Ничего не найдено в выбранной категории. Вот результаты по всем словам.',
    emptyHint: 'Попробуй изменить запрос или выбрать другую тему.',
    resetSearch: 'Сбросить поиск',
    footer: 'СЛОВАРЬ УЛЬПАНА',
    copyPhotoPrompt: 'Скопировать запрос для перевода слов с фото',
    photoPromptCopied: 'Скопирован запрос к чат-боту для перевода новых слов с фото.',
    photoPromptCopyUnconfirmed: 'Попробуй вставить запрос. Если он не вставился, скопируй ещё раз.',
    records: (count, date) => {
      const category = new Intl.PluralRules('ru').select(count);
      const noun = category === 'one' ? 'запись' : category === 'few' ? 'записи' : 'записей';
      return `${count} ${noun}, обновлено ${date}`;
    },
  },
  es: {
    printSelected: (count) => `Seleccionadas: ${count}`,
    selectForPrint: (word) => `Seleccionar para imprimir: ${word}`,
    selectSection: 'Seleccionar todas',
    deselectSection: 'Quitar selección',
    printPreview: 'Vista previa de impresión',
    clearPrintSelection: 'Borrar selección',
    printAction: 'Imprimir / Guardar PDF',
    printExpand: 'Expandir todas las tarjetas',
    printClose: 'Cerrar',
    printHint: 'A4 · 5 columnas. Selecciona una escala del 100% al imprimir.',
    printFontsLoading: 'Preparando las fuentes…',
    printFontsError:
      'No se pudo cargar la fuente. Inténtalo de nuevo o desactiva la letra manuscrita.',

    loading: 'Cargando el diccionario…',
    loadError: 'No se pudo cargar el diccionario. Comprueba la conexión e inténtalo de nuevo.',
    retry: 'Reintentar',
    root: 'raíz:',
    rootUnlisted: 'sin indicar',
    pageTitle: 'Diccionario del ulpán',
    brand: 'ULPÁN',
    dictionary: 'DICCIONARIO',
    backToTop: 'Diccionario del ulpán, volver arriba',
    introduction:
      'Aquí están las palabras que nuestro grupo ha estudiado en clase o en los ejercicios de tarea. Las añado manualmente después de cada clase, así que pueden faltar algunas. Por favor, avísame si encuentras errores en las palabras o cualquier problema con el sitio.',
    searchLabel: 'Buscar en el diccionario',
    clearSearch: 'Borrar búsqueda',
    searchPlaceholder: 'Buscar en español o hebreo',
    searchHint: 'HEBREO · PRONUNCIACIÓN · TRADUCCIÓN',
    niqqud: 'Niqqud',
    handwriting: 'Manuscrita',
    handwritingShort: 'Manuscr.',
    translation: 'Traducción',
    translationShort: 'Trad.',
    revealTranslation: 'Mostrar traducción durante 5 segundos',
    language: 'Idioma de la interfaz',
    dictionaryViews: 'Vistas del diccionario',
    byTopicShort: 'Por tema',
    byDateShort: 'Por fecha',
    byDateAdded: 'Por fecha de incorporación',
    allBinyanim: 'Todos',
    binyan: 'Binyán',
    allTopics: 'Todos los temas',
    allWords: 'Todas las palabras',
    found: 'Resultados:',
    withoutNiqqud: 'Sin niqqud:',
    withNiqqud: 'Con niqqud:',
    emptyTitle: 'No se encontraron resultados',
    searchFallbackNotice:
      'No se encontraron resultados en la categoría seleccionada. Estos son los resultados de todo el diccionario.',
    emptyHint: 'Prueba otra búsqueda o selecciona otro tema.',
    resetSearch: 'Borrar búsqueda',
    footer: 'DICCIONARIO DEL ULPÁN',
    copyPhotoPrompt: 'Copiar instrucciones para traducir palabras de una foto',
    photoPromptCopied:
      'Instrucciones copiadas para traducir palabras nuevas de una foto con un chatbot.',
    photoPromptCopyUnconfirmed:
      'Intenta pegar las instrucciones. Si no aparecen, vuelve a copiarlas.',
    records: (count, date) => `${count} ${count === 1 ? 'entrada' : 'entradas'} · Act. ${date}`,
  },
};
