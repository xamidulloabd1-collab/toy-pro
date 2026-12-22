export type Lang = 'uz' | 'ru' | 'en';

export const dictionaries = {
  uz: {
    nav: {
      overview: "Umumiy", events: "To‘ylarim", guests: "Mehmonlar",
      invitations: "Taklifnomalar", seating: "O‘tirish rejasi", budget: "Budjet",
      vendors: "Yetkazib beruvchilar", timeline: "Kun tartibi",
      checklist: "Vazifalar", documents: "Hujjatlar", analytics: "Tahlil",
      settings: "Sozlamalar",
    },
    common: {
      add: "Qo‘shish", edit: "Tahrirlash", delete: "O‘chirish",
      save: "Saqlash", cancel: "Bekor qilish", confirm: "Tasdiqlash",
      search: "Qidiruv", filter: "Filtr", reset: "Qayta o‘rnatish",
      yes: "Ha", no: "Yo‘q", loading: "Yuklanmoqda...",
      empty: "Ma'lumot yo‘q", demo: "Demo ma'lumot",
      close: "Yopish", back: "Orqaga", next: "Keyingi", print: "Chop etish",
      export: "Eksport", duplicate: "Nusxalash", archive: "Arxivlash",
    },
    event: {
      title: "Nomi", type: "Turi", date: "Sana", startTime: "Boshlanish",
      endTime: "Tugash", venue: "Manzil (nom)", address: "To‘liq manzil",
      expectedGuests: "Kutilgan mehmonlar", budget: "Budjet",
      description: "Tavsif", organizer: "Tashkilotchi", status: "Holat",
      daysLeft: "kun qoldi", createEvent: "Yangi to‘y yaratish",
      types: {
        wedding: "To‘y", engagement: "Unashuv", nikoh: "Nikoh",
        birthday: "Tug‘ilgan kun", anniversary: "Yubiley",
        family: "Oilaviy", corporate: "Korporativ", private: "Shaxsiy",
      },
      statuses: {
        planning: "Rejalashtirish", preparation: "Tayyorgarlik",
        confirmed: "Tasdiqlangan", completed: "Yakunlangan", cancelled: "Bekor qilingan",
      },
    },
    guest: {
      fullName: "F.I.Sh.", phone: "Telefon", group: "Guruh",
      family: "Oila/Tashkilot", accompanying: "Hamroh", invitation: "Taklifnoma",
      attendance: "Kelish", table: "Stol", notes: "Izoh",
      groups: {
        groom_family: "Kuyov tomoni", bride_family: "Kelin tomoni",
        relatives: "Qarindoshlar", friends: "Do‘stlar",
        colleagues: "Hamkasblar", other: "Boshqa",
      },
      attendanceStatuses: {
        pending: "Kutilmoqda", confirmed: "Tasdiqlangan", declined: "Rad etilgan",
      },
      invitationStatuses: {
        not_sent: "Yuborilmagan", sent: "Yuborilgan", delivered: "Yetkazilgan",
      },
    },
    budget: {
      planned: "Rejalashtirilgan", actual: "Haqiqiy", paid: "To‘langan",
      outstanding: "Qarz", remaining: "Qoldiq", addExpense: "Xarajat qo‘shish",
      categories: {
        venue: "Manzil", catering: "Ovqatlanish", decoration: "Bezash",
        photography: "Suratga olish", videography: "Video", music: "Musiqa",
        clothing: "Kiyim", invitations: "Taklifnoma", transportation: "Transport",
        flowers: "Gullar", lighting: "Yoritish", equipment: "Uskunalar",
        accommodation: "Yashash", other: "Boshqa",
      },
    },
    seating: {
      addTable: "Stol qo‘shish", unassigned: "Tayinlanmagan",
      capacity: "Sig‘im", overCapacity: "Sig‘im oshib ketdi",
      shapes: { round: "Dumaloq", rectangle: "To‘g‘ri to‘rtburchak", oval: "Oval", square: "Kvadrat" },
    },
    checklist: {
      addTask: "Vazifa qo‘shish", progress: "Bajarilgan",
      priorities: { low: "Past", medium: "O‘rta", high: "Yuqori" },
    },
    vendor: {
      addVendor: "Yetkazib beruvchi qo‘shish", favorite: "Sevimli",
      agreedPrice: "Kelishilgan narx", priceEstimate: "Taxminiy narx",
    },
    timeline: {
      addItem: "Bosqich qo‘shish", conflict: "Vaqt to‘qnashuvi",
      statuses: { planned: "Rejalashtirilgan", in_progress: "Jarayonda", done: "Bajarilgan", cancelled: "Bekor" },
    },
  },
  ru: {
    nav: {
      overview: "Обзор", events: "Мои события", guests: "Гости",
      invitations: "Приглашения", seating: "План рассадки", budget: "Бюджет",
      vendors: "Поставщики", timeline: "Таймлайн", checklist: "Задачи",
      documents: "Документы", analytics: "Аналитика", settings: "Настройки",
    },
    common: {
      add: "Добавить", edit: "Редактировать", delete: "Удалить",
      save: "Сохранить", cancel: "Отмена", confirm: "Подтвердить",
      search: "Поиск", filter: "Фильтр", reset: "Сбросить",
      yes: "Да", no: "Нет", loading: "Загрузка...",
      empty: "Нет данных", demo: "Демо данные",
      close: "Закрыть", back: "Назад", next: "Далее", print: "Печать",
      export: "Экспорт", duplicate: "Дублировать", archive: "Архивировать",
    },
    event: {
      title: "Название", type: "Тип", date: "Дата", startTime: "Начало",
      endTime: "Окончание", venue: "Место", address: "Адрес",
      expectedGuests: "Ожидаемые гости", budget: "Бюджет",
      description: "Описание", organizer: "Организатор", status: "Статус",
      daysLeft: "дней осталось", createEvent: "Создать событие",
      types: {
        wedding: "Свадьба", engagement: "Помолвка", nikoh: "Никах",
        birthday: "День рождения", anniversary: "Юбилей",
        family: "Семейное", corporate: "Корпоратив", private: "Частное",
      },
      statuses: {
        planning: "Планирование", preparation: "Подготовка",
        confirmed: "Подтверждено", completed: "Завершено", cancelled: "Отменено",
      },
    },
    guest: {
      fullName: "Ф.И.О.", phone: "Телефон", group: "Группа",
      family: "Семья/Организация", accompanying: "Сопровождающие",
      invitation: "Приглашение", attendance: "Посещение", table: "Стол", notes: "Заметки",
      groups: {
        groom_family: "Сторона жениха", bride_family: "Сторона невесты",
        relatives: "Родственники", friends: "Друзья",
        colleagues: "Коллеги", other: "Другое",
      },
      attendanceStatuses: {
        pending: "Ожидание", confirmed: "Подтверждено", declined: "Отказ",
      },
      invitationStatuses: {
        not_sent: "Не отправлено", sent: "Отправлено", delivered: "Доставлено",
      },
    },
    budget: {
      planned: "Планировано", actual: "Фактически", paid: "Оплачено",
      outstanding: "Задолженность", remaining: "Остаток", addExpense: "Добавить расход",
      categories: {
        venue: "Место", catering: "Питание", decoration: "Оформление",
        photography: "Фото", videography: "Видео", music: "Музыка",
        clothing: "Одежда", invitations: "Приглашения", transportation: "Транспорт",
        flowers: "Цветы", lighting: "Освещение", equipment: "Оборудование",
        accommodation: "Проживание", other: "Другое",
      },
    },
    seating: {
      addTable: "Добавить стол", unassigned: "Не назначены",
      capacity: "Вместимость", overCapacity: "Переполнено",
      shapes: { round: "Круглый", rectangle: "Прямоугольный", oval: "Овальный", square: "Квадратный" },
    },
    checklist: {
      addTask: "Добавить задачу", progress: "Выполнено",
      priorities: { low: "Низкий", medium: "Средний", high: "Высокий" },
    },
    vendor: {
      addVendor: "Добавить поставщика", favorite: "Избранное",
      agreedPrice: "Согласованная цена", priceEstimate: "Оценка",
    },
    timeline: {
      addItem: "Добавить пункт", conflict: "Конфликт времени",
      statuses: { planned: "Планируется", in_progress: "В работе", done: "Выполнено", cancelled: "Отменено" },
    },
  },
  en: {
    nav: {
      overview: "Overview", events: "My Events", guests: "Guests",
      invitations: "Invitations", seating: "Seating Planner", budget: "Budget",
      vendors: "Vendors", timeline: "Timeline", checklist: "Checklist",
      documents: "Documents", analytics: "Analytics", settings: "Settings",
    },
    common: {
      add: "Add", edit: "Edit", delete: "Delete",
      save: "Save", cancel: "Cancel", confirm: "Confirm",
      search: "Search", filter: "Filter", reset: "Reset",
      yes: "Yes", no: "No", loading: "Loading...",
      empty: "No data", demo: "Demo data",
      close: "Close", back: "Back", next: "Next", print: "Print",
      export: "Export", duplicate: "Duplicate", archive: "Archive",
    },
    event: {
      title: "Title", type: "Type", date: "Date", startTime: "Start",
      endTime: "End", venue: "Venue", address: "Address",
      expectedGuests: "Expected guests", budget: "Budget",
      description: "Description", organizer: "Organizer", status: "Status",
      daysLeft: "days left", createEvent: "Create Event",
      types: {
        wedding: "Wedding", engagement: "Engagement", nikoh: "Nikoh",
        birthday: "Birthday", anniversary: "Anniversary",
        family: "Family", corporate: "Corporate", private: "Private",
      },
      statuses: {
        planning: "Planning", preparation: "Preparation",
        confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled",
      },
    },
    guest: {
      fullName: "Full name", phone: "Phone", group: "Group",
      family: "Family/Organization", accompanying: "Accompanying",
      invitation: "Invitation", attendance: "Attendance", table: "Table", notes: "Notes",
      groups: {
        groom_family: "Groom's family", bride_family: "Bride's family",
        relatives: "Relatives", friends: "Friends",
        colleagues: "Colleagues", other: "Other",
      },
      attendanceStatuses: {
        pending: "Pending", confirmed: "Confirmed", declined: "Declined",
      },
      invitationStatuses: {
        not_sent: "Not sent", sent: "Sent", delivered: "Delivered",
      },
    },
    budget: {
      planned: "Planned", actual: "Actual", paid: "Paid",
      outstanding: "Outstanding", remaining: "Remaining", addExpense: "Add expense",
      categories: {
        venue: "Venue", catering: "Catering", decoration: "Decoration",
        photography: "Photography", videography: "Videography", music: "Music",
        clothing: "Clothing", invitations: "Invitations", transportation: "Transportation",
        flowers: "Flowers", lighting: "Lighting", equipment: "Equipment",
        accommodation: "Accommodation", other: "Other",
      },
    },
    seating: {
      addTable: "Add table", unassigned: "Unassigned",
      capacity: "Capacity", overCapacity: "Over capacity",
      shapes: { round: "Round", rectangle: "Rectangle", oval: "Oval", square: "Square" },
    },
    checklist: {
      addTask: "Add task", progress: "Done",
      priorities: { low: "Low", medium: "Medium", high: "High" },
    },
    vendor: {
      addVendor: "Add vendor", favorite: "Favorite",
      agreedPrice: "Agreed price", priceEstimate: "Estimate",
    },
    timeline: {
      addItem: "Add item", conflict: "Time conflict",
      statuses: { planned: "Planned", in_progress: "In progress", done: "Done", cancelled: "Cancelled" },
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)['uz'];
