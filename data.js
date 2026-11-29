/* ДЕМО-ПОРТФОЛИО (вымышленная ученица).
   Показывается по ссылке «Пример портфолио» без входа
   и используется как стартовое содержимое тестовых аккаунтов в локальном режиме.
   Настоящие данные учеников хранятся в Firebase и сюда не попадают. */

window.PF_DEMO = {
  student: {
    name: "Динара Нурланова",
    grade: "8 Б",
    school: L("Школа-гимназия № 12, г. Костанай", "School-Gymnasium No. 12, Kostanay"),
    year: "2026–2027",
    photo: "",
    motto: L("Сначала разобраться, потом сделать красиво.", "Understand it first, then make it look good."),
    about: L(
      "Учусь в 8 классе. Больше всего люблю информатику и математику: мне нравится придумывать, как заставить компьютер решать задачу самому. Пишу небольшие программы на Python и делаю игры в Scratch. В свободное время играю на домбре и хожу в шахматный клуб.",
      "I am in grade 8. I like computer science and maths most: I enjoy working out how to make a computer solve a task on its own. I write small programs in Python and build games in Scratch. In my free time I play the dombra and go to a chess club."
    ),
    interests: [L("Программирование", "Programming"), L("Шахматы", "Chess"), L("Домбра", "Dombra"), L("Научно-популярные книги", "Popular science books")],
    strengths: [L("Логическое мышление", "Logical thinking"), L("Довожу начатое до конца", "I finish what I start"), L("Умею объяснять другим", "I can explain things to others")],
    dream: L(
      "Поступить в профильный класс по информатике и стать разработчиком образовательных программ.",
      "To join a computer science class and become a developer of educational software."
    )
  },

  grades: [
    { subject: "inf",  q: [5, 5, null, null] },
    { subject: "math", q: [5, 4, null, null] },
    { subject: "phys", q: [4, 4, null, null] },
    { subject: "eng",  q: [4, 5, null, null] },
    { subject: "hist", q: [4, 4, null, null] },
    { subject: "lit",  q: [4, 5, null, null] }
  ],

  summative: [
    { id: "s1", date: "2026-09-26", subject: "inf",  type: "unit", topic: L("Алгоритмы и исполнители", "Algorithms and executors"), score: 18, max: 20 },
    { id: "s2", date: "2026-10-10", subject: "math", type: "unit", topic: L("Линейные уравнения", "Linear equations"), score: 13, max: 15 },
    { id: "s3", date: "2026-10-17", subject: "eng",  type: "unit", topic: L("Рассказ о проекте", "Talking about a project"), score: 17, max: 20 },
    { id: "s4", date: "2026-10-24", subject: "inf",  type: "term", topic: L("Итоговая работа за 1 четверть", "Term 1 final paper"), score: 37, max: 40 },
    { id: "s5", date: "2026-10-25", subject: "math", type: "term", topic: L("Итоговая работа за 1 четверть", "Term 1 final paper"), score: 31, max: 40 }
  ],

  projects: [
    { id: "p1", subject: "inf", date: "2026-10-12", self: 5, link: "",
      title: L("Игра «Ловец слов» в Scratch", "“Word Catcher” game in Scratch"),
      text: L("Игра на скорость: нужно ловить слова с правильным окончанием. Сделала три уровня, счётчик очков и таблицу рекордов. Самым сложным оказалось сделать так, чтобы слова не повторялись.",
              "A speed game where you catch words with the correct ending. I made three levels, a score counter and a high-score table. The hardest part was making sure words do not repeat.") },
    { id: "p2", subject: "inf", date: "2026-09-20", self: 4, link: "works/grade-calculator.html",
      title: L("Калькулятор успеваемости на Python", "Grade calculator in Python"),
      text: L("Консольная программа считает средний балл по предметам и показывает, какую оценку нужно получить, чтобы выйти на «5» в четверти.",
              "A console program that calculates the average mark per subject and shows what mark is needed to reach a 5 for the term.") },
    { id: "p3", subject: "math", date: "2026-10-05", self: 4, link: "works/golden-ratio.html",
      title: L("Золотое сечение вокруг нас", "The golden ratio around us"),
      text: L("Исследование: измерила пропорции 12 предметов (книги, экраны, окна) и сравнила с числом 1,618. Результаты свела в таблицу и построила диаграмму.",
              "A study: I measured the proportions of 12 objects (books, screens, windows) and compared them with 1.618. The results are in a table and a chart.") },
    { id: "p4", subject: "phys", date: "2026-11-02", self: 3, link: "",
      versions: [{ date: "2026-10-30", self: 2, link: "",
        title: L("Опыт «Скорость остывания воды»", "Experiment: how fast water cools"),
        text: L("Первый вариант: таблица замеров без графика и вывода.", "First version: a table of measurements, no graph or conclusion.") }],
      title: L("Опыт «Скорость остывания воды»", "Experiment: how fast water cools"),
      text: L("Замеряла температуру воды в трёх ёмкостях каждые 2 минуты. График получился, но вывод пока неполный — нужно повторить опыт с крышкой.",
              "I measured water temperature in three containers every 2 minutes. The graph is done, but the conclusion is incomplete: I need to repeat the test with a lid.") },
    { id: "p5", subject: "eng", date: "2026-10-16", self: 5, link: "",
      title: L("Видеопрезентация «My School Day»", "Video presentation “My School Day”"),
      text: L("Минутный рассказ о моём школьном дне на английском: сама написала сценарий, записала звук и смонтировала ролик.",
              "A one-minute story about my school day in English: I wrote the script, recorded the audio and edited the video myself.") },
    { id: "p6", subject: "hist", date: "2026-09-30", self: 4, link: "works/khanate-timeline.html",
      title: L("Лента времени: Казахское ханство", "Timeline: the Kazakh Khanate"),
      text: L("Интерактивная лента с 7 датами и иллюстрациями. Источники указаны под каждым событием.",
              "An interactive timeline with 7 dates and illustrations. Sources are listed under every event.") }
  ],

  /* оценки учителя за проекты: id проекта → {score, comment} */
  projectMarks: {
    p1: { score: 5, comment: L("Хорошая логика уровней, есть тестирование.", "Good level logic, and the game was tested."),
          goal: L("Составлять алгоритмы с ветвлением и циклами и проверять, как они работают", "Build algorithms with branching and loops and test how they work") },
    p4: { score: 3, comment: L("Повторить опыт и сделать вывод по данным.", "Repeat the test and draw a conclusion from the data."),
          history: [{ date: "2026-10-31", score: 2, comment: L("Есть только график, вывода нет.", "There is only a graph, no conclusion.") }] }
  },

  awards: [
    { id: "a1", date: "2026-04-18", level: "city",
      title: L("Городская олимпиада по информатике", "City computer science olympiad"),
      place: L("II место", "2nd place"), org: L("Отдел образования г. Костанай", "Kostanay Education Department") },
    { id: "a2", date: "2026-02-11", level: "school",
      title: L("Школьный конкурс проектов «Юный исследователь»", "School project contest “Young Researcher”"),
      place: L("I место", "1st place"), org: L("Школа-гимназия № 12", "School-Gymnasium No. 12") },
    { id: "a3", date: "2025-11-30", level: "region",
      title: L("Областной конкурс «Кодим вместе»", "Regional contest “Coding Together”"),
      place: L("Сертификат участника", "Participant certificate"), org: L("Костанайский региональный университет", "Kostanay Regional University") },
    { id: "a4", date: "2025-05-20", level: "school",
      title: L("Грамота «За успехи в учёбе»", "Certificate “For academic achievement”"),
      place: "", org: L("Школа-гимназия № 12", "School-Gymnasium No. 12") }
  ],

  activities: [
    { id: "c1", period: "2025 — 2026", title: L("Кружок «Программирование на Python»", "Python programming club"),
      role: L("Участница", "Member"), text: L("Занятия дважды в неделю, выполнила 12 практических заданий.", "Twice a week; completed 12 practical tasks.") },
    { id: "c2", period: "2024 — 2026", title: L("Шахматный клуб школы", "School chess club"),
      role: L("Капитан команды 7–8 классов", "Captain of the grade 7–8 team"), text: L("Организую внутришкольные турниры, помогаю младшим разбирать партии.", "I organise in-school tournaments and help younger players analyse games.") },
    { id: "c3", period: "2021 — 2026", title: L("Музыкальная школа, класс домбры", "Music school, dombra class"),
      role: L("Ученица", "Student"), text: L("Выступаю на школьных концертах.", "I perform at school concerts.") }
  ],

  goals: [
    { id: "g1", done: true,  period: L("1 четверть", "Term 1"), text: L("Закончить игру в Scratch и выложить её в школьный блог", "Finish the Scratch game and post it on the school blog") },
    { id: "g2", done: true,  period: L("1 четверть", "Term 1"), text: L("Получить «5» по информатике за четверть", "Get a 5 in computer science for the term") },
    { id: "g3", done: false, period: L("2 четверть", "Term 2"), text: L("Подтянуть физику до «5»", "Raise physics to a 5") },
    { id: "g4", done: false, period: L("Учебный год", "School year"), text: L("Выйти в финал областной олимпиады по информатике", "Reach the final of the regional computer science olympiad") }
  ],

  reflections: [
    { id: "r1", date: "2026-11-02",
      title: L("Что пошло не так с опытом по физике", "What went wrong with the physics experiment"),
      text: L("Я сразу начала измерять, не продумав, как фиксировать температуру. Из-за этого первые данные неточные. В следующий раз сначала составлю таблицу и разделю роли: кто измеряет, а кто записывает.",
              "I started measuring without planning how to record the temperature, so the first data are inaccurate. Next time I will make a table first and split the roles: one measures, one writes down.") },
    { id: "r2", date: "2026-10-13",
      title: L("Чему меня научила игра в Scratch", "What the Scratch game taught me"),
      text: L("Раньше я думала, что главное — придумать идею. Теперь понимаю: большая часть работы — это проверка и исправление ошибок. Тестировать игру мне помогали одноклассники, и их замечания оказались очень полезными.",
              "I used to think the idea was the main thing. Now I see that most of the work is testing and fixing errors. Classmates helped me test the game and their comments were very useful.") }
  ],

  reviews: [
    { id: "v1", date: "2026-10-26", author: "Айгерим Сериковна", role: L("Учитель информатики", "Computer science teacher"),
      text: L("Динара работает самостоятельно и всегда проверяет результат. Хочется, чтобы она чаще выступала перед классом со своими решениями.",
              "Dinara works independently and always checks her results. I would like her to present her solutions to the class more often.") },
    { id: "v2", date: "2026-10-27", author: "Мария Ивановна", role: L("Классный руководитель", "Class teacher"),
      text: L("Ответственная, помогает одноклассникам с компьютерными заданиями.", "Responsible; helps classmates with computer tasks.") }
  ],

  contacts: { email: "student@example.kz", phone: "", links: [{ label: "Scratch", url: "https://scratch.mit.edu" }] },
  updated: "2026-11-03"
};
