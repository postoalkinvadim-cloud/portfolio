/* ============================================================
   НАСТРОЙКИ САЙТА
   Файл редактируется один раз при установке.
   ============================================================ */
const L = (ru, en) => ({ ru, en });

window.PF_CONFIG = {

  /* --- Firebase ---
     Здесь стоят настоящие значения проекта Firebase, поэтому сайт работает
     с аккаунтами и общей базой. Если заменить их на заглушки (ВСТАВЬТЕ…),
     сайт перейдёт в локальный режим: данные в браузере, для проверки и показа.
     Значения берутся в Firebase Console → Project settings → Your apps → Web app.
     Подробная инструкция — в файле SETUP.md. */
  firebase: {
    apiKey: "AIzaSyBUxeOSpmUwrIJO7j6DvLz2GUbDwmq4AQg",
    authDomain: "portfolio-38d6f.firebaseapp.com",
    projectId: "portfolio-38d6f",
    appId: "1:96601704641:web:e28203504780fbe4c92c40"
  },

  /* "kz" — показывать СОР/СОЧ (суммативное оценивание), "neutral" — только четверти */
  assessment: "kz",

  /* Язык при первом открытии: "ru" | "en" */
  lang: "ru",

  /* Список предметов для оценок и проектов. Можно добавлять свои. */
  subjects: {
    inf:  L("Информатика", "Computer science"),
    math: L("Математика", "Mathematics"),
    phys: L("Физика", "Physics"),
    eng:  L("Английский язык", "English"),
    hist: L("История Казахстана", "History of Kazakhstan"),
    lit:  L("Русская литература", "Russian literature"),
    kaz:  L("Казахский язык", "Kazakh language"),
    bio:  L("Биология", "Biology"),
    chem: L("Химия", "Chemistry"),
    geo:  L("География", "Geography"),
    art:  L("Изобразительное искусство", "Art"),
    pe:   L("Физкультура", "Physical education")
  }
};
