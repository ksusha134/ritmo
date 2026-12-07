import type {HabitInput,Weekday} from '../types';
export const CATEGORIES=['Здоровье','Спорт','Продуктивность','Личное развитие'];
export const PALETTE=['#8878E8','#79BDA0','#EEB16C','#E58EA7','#70A9D9','#A78ECF','#D99B76','#84AFB8'];
const MWF:Weekday[]=[1,3,5];
type Template={id:string;name:string;category:string;icon:string;color:string;type:HabitInput['type'];target:number;unit:string;description:string;days?:Weekday[]};
export const TEMPLATES:Template[]=[
  {id:'sleep',name:'Здоровый сон',category:'Здоровье',icon:'moon',color:PALETTE[0],type:'duration',target:480,unit:'мин',description:'Спать не менее 8 часов каждую ночь'},
  {id:'water',name:'Пить воду',category:'Здоровье',icon:'droplets',color:PALETTE[4],type:'quantity',target:2000,unit:'мл',description:'Поддерживать водный баланс в течение дня'},
  {id:'walk',name:'Прогулка',category:'Здоровье',icon:'footprints',color:PALETTE[1],type:'duration',target:30,unit:'мин',description:'Быть на свежем воздухе'},
  {id:'meditate',name:'Медитация',category:'Здоровье',icon:'flower-2',color:PALETTE[5],type:'duration',target:10,unit:'мин',description:'Несколько минут спокойствия'},
  {id:'workout',name:'Тренировка',category:'Спорт',icon:'dumbbell',color:PALETTE[2],type:'boolean',target:1,unit:'раз',description:'Три тренировки в неделю: Пн, Ср, Пт',days:MWF},
  {id:'exercise',name:'Зарядка',category:'Спорт',icon:'sun',color:PALETTE[2],type:'duration',target:10,unit:'мин',description:'Разбудить тело с утра'},
  {id:'stretch',name:'Растяжка',category:'Спорт',icon:'activity',color:PALETTE[3],type:'duration',target:15,unit:'мин',description:'Улучшать гибкость и подвижность'},
  {id:'steps',name:'Шаги',category:'Спорт',icon:'footprints',color:PALETTE[1],type:'quantity',target:8000,unit:'шагов',description:'Добавить движения в каждый день'},
  {id:'work',name:'Работа',category:'Продуктивность',icon:'briefcase-business',color:PALETTE[0],type:'duration',target:120,unit:'мин',description:'Время на сосредоточенную работу'},
  {id:'study',name:'Учёба',category:'Продуктивность',icon:'graduation-cap',color:PALETTE[4],type:'duration',target:60,unit:'мин',description:'Регулярно учиться новому'},
  {id:'read',name:'Чтение',category:'Продуктивность',icon:'book-open',color:PALETTE[5],type:'duration',target:20,unit:'мин',description:'Читать по чуть-чуть каждый день'},
  {id:'language',name:'Изучение языка',category:'Продуктивность',icon:'languages',color:PALETTE[1],type:'duration',target:20,unit:'мин',description:'Практика иностранного языка'},
  {id:'project',name:'Работа над проектом',category:'Продуктивность',icon:'laptop',color:PALETTE[0],type:'duration',target:60,unit:'мин',description:'Время на личные идеи и проекты'},
  {id:'diary',name:'Дневник',category:'Личное развитие',icon:'notebook-pen',color:PALETTE[3],type:'boolean',target:1,unit:'раз',description:'Пять минут для себя'},
  {id:'plan',name:'Планирование',category:'Личное развитие',icon:'list-todo',color:PALETTE[4],type:'boolean',target:1,unit:'раз',description:'Определить главное на день'},
  {id:'clean',name:'Уборка',category:'Личное развитие',icon:'sparkles',color:PALETTE[2],type:'boolean',target:1,unit:'раз',description:'Поддерживать порядок'},
  {id:'offline',name:'Время без телефона',category:'Личное развитие',icon:'smartphone-off',color:PALETTE[1],type:'duration',target:30,unit:'мин',description:'Отдохнуть от экрана'}
];
export function templateInput(t:Template,day:string):HabitInput {return {name:t.name,description:t.description,icon:t.icon,color:t.color,category:t.category,type:t.type,target:t.target,unit:t.unit,schedule:t.days?{type:'weekdays',days:[...t.days]}:{type:'daily'},startDate:day,reminder:''};}
