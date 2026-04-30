import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      appName: "Driving School",
      nav: {
        dashboard: "Dashboard",
        myBookings: "My bookings",
        admin: "Admin",
        logout: "Log out",
        login: "Log in",
        register: "Register",
      },
      auth: {
        email: "Email",
        password: "Password",
        loginTitle: "Log in",
        registerTitle: "Create account",
        loginCta: "Log in",
        registerCta: "Register",
        toRegister: "No account? Register",
        toLogin: "Already have an account? Log in",
      },
      dashboard: {
        title: "Instructors",
        pickDate: "Pick a date",
        pricePerHour: "{{price}} KGS / hour",
        taken: "taken",
        bookErrorPickDate: "Please pick a date",
        bookErrorLogin: "You are not logged in",
        bookSuccess: "Booked",
      },
      bookings: {
        title: "My bookings",
        back: "Back",
        instructor: "Instructor",
        date: "Date",
        time: "Time",
        remove: "Delete",
        empty: "No bookings yet",
      },
      common: {
        theme: "Theme",
        language: "Language",
        light: "Light",
        dark: "Dark",
        save: "Save",
        cancel: "Cancel",
        loading: "Loading…",
        error: "Something went wrong",
      },
    },
  },
  ru: {
    translation: {
      appName: "Автошкола",
      nav: {
        dashboard: "Главная",
        myBookings: "Мои записи",
        admin: "Админ",
        logout: "Выйти",
        login: "Вход",
        register: "Регистрация",
      },
      auth: {
        email: "Email",
        password: "Пароль",
        loginTitle: "Вход",
        registerTitle: "Регистрация",
        loginCta: "Войти",
        registerCta: "Зарегистрироваться",
        toRegister: "Нет аккаунта? Регистрация",
        toLogin: "Уже есть аккаунт? Войти",
      },
      dashboard: {
        title: "Инструкторы",
        pickDate: "Выберите дату",
        pricePerHour: "{{price}} сом / час",
        taken: "занято",
        bookErrorPickDate: "Выберите дату",
        bookErrorLogin: "Вы не вошли",
        bookSuccess: "Запись создана",
      },
      bookings: {
        title: "Мои записи",
        back: "Назад",
        instructor: "Инструктор",
        date: "Дата",
        time: "Время",
        remove: "Удалить",
        empty: "Пока нет записей",
      },
      common: {
        theme: "Тема",
        language: "Язык",
        light: "Светлая",
        dark: "Тёмная",
        save: "Сохранить",
        cancel: "Отмена",
        loading: "Загрузка…",
        error: "Произошла ошибка",
      },
    },
  },
};

const storedLang = (() => {
  try {
    return localStorage.getItem("lang");
  } catch {
    return null;
  }
})();

i18n.use(initReactI18next).init({
  resources,
  lng: storedLang || "ru",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
