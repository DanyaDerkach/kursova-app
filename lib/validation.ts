import * as yup from "yup";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const loginSchema = yup.object({
  email: yup.string().trim().email("Некоректний email").required("Вкажіть email"),
  password: yup.string().min(6, "Мінімум 6 символів").required("Вкажіть пароль"),
});

export const employeeSchema = yup.object({
  name: yup.string().trim().min(2, "Мінімум 2 символи").required("Вкажіть ім'я"),
  email: yup.string().trim().lowercase().email("Некоректний email").required("Вкажіть email"),
  position: yup.string().trim().default(""),
  role: yup.mixed<"admin" | "employee">().oneOf(["admin", "employee"]).required(),
  color: yup.string().matches(/^#[0-9a-fA-F]{6}$/, "Некоректний колір").default("#1677ff"),
  password: yup.string().min(6, "Мінімум 6 символів").optional(),
});

const shiftFields = {
  type: yup.mixed<"work" | "dayoff" | "vacation">().oneOf(["work", "dayoff", "vacation"]).required(),
  start: yup.string().matches(TIME).optional(),
  end: yup.string().matches(TIME).optional(),
  hours: yup.number().min(0).max(24, "Не більше 24 годин").default(0),
  note: yup.string().trim().max(200).optional(),
};

export const assignScheduleSchema = yup.object({
  userIds: yup.array(yup.string().required()).min(1, "Оберіть працівників").required(),
  from: yup.string().matches(DATE).required(),
  to: yup.string().matches(DATE).required(),
  weekdays: yup.array(yup.number().min(0).max(6).required()).min(1, "Оберіть дні тижня").required(),
  overwrite: yup.boolean().default(true),
  ...shiftFields,
});

export const updateShiftSchema = yup.object(shiftFields);
