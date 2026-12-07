import type {HabitInput} from '../types';
import {todayISO,toISO,fromISO} from './dates';
export function validateHabitInput(v:HabitInput):string|null {
  if(v.name.trim().length<2||v.name.trim().length>70)return 'Название должно содержать от 2 до 70 символов';
  if(v.description.length>500)return 'Описание слишком длинное';
  if(!v.category.trim()||v.category.length>64)return 'Выберите категорию';
  if(!Number.isFinite(v.target)||v.target<=0||v.target>100000000)return 'Цель должна быть положительным числом';
  if(v.type==='boolean'&&v.target!==1)return 'Для отметки выполнения цель должна быть равна 1';
  if(!v.unit.trim()||v.unit.length>24)return 'Укажите единицу измерения';
  if(v.schedule.type==='weekdays'&&v.schedule.days.length===0)return 'Выберите хотя бы один день недели';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v.startDate)||!Number.isFinite(fromISO(v.startDate).getTime())||toISO(fromISO(v.startDate))!==v.startDate||v.startDate>todayISO())return 'Выберите существующую дату не позднее сегодня';
  if(v.reminder&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.reminder))return 'Неверное время напоминания';
  return null;
}
