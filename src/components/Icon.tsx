import * as L from 'lucide-react';
import type {LucideProps} from 'lucide-react';
import type {ComponentType} from 'react';
export const ICON_CHOICES=['check','moon','droplets','footprints','flower-2','dumbbell','sun','activity','briefcase-business','graduation-cap','book-open','languages','laptop','notebook-pen','list-todo','sparkles','smartphone-off','heart','coffee','music','bike','utensils','brush','leaf','target','brain','timer','smile','pen-line','code-2'];
const names:Record<string,string>={
  'check':'Check','moon':'Moon','droplets':'Droplets','footprints':'Footprints','flower-2':'Flower2','dumbbell':'Dumbbell','sun':'Sun','activity':'Activity','briefcase-business':'BriefcaseBusiness','graduation-cap':'GraduationCap','book-open':'BookOpen','languages':'Languages','laptop':'Laptop','notebook-pen':'NotebookPen','list-todo':'ListTodo','sparkles':'Sparkles','smartphone-off':'SmartphoneOff','heart':'Heart','coffee':'Coffee','music':'Music','bike':'Bike','utensils':'Utensils','brush':'Brush','leaf':'Leaf','target':'Target','brain':'Brain','timer':'Timer','smile':'Smile','pen-line':'PenLine','code-2':'Code2',
  'lock':'LockKeyhole','flame':'Flame','zap':'Zap','trophy':'Trophy','medal':'Medal','calendar-check':'CalendarCheck'
};
export function HabitIcon({name,...props}:LucideProps & {name:string}){
  const lookup=names[name]??'Target';const C=(L as unknown as Record<string,ComponentType<LucideProps>>)[lookup]??L.Target;
  return <C {...props}/>;
}
