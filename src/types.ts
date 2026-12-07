export type TrackingType = 'boolean'|'quantity'|'duration'|'limit';
export type Weekday = 0|1|2|3|4|5|6;
export type Schedule = {type:'daily'} | {type:'weekdays'; days:Weekday[]};
export type HabitVersion = {from:string; type:TrackingType; target:number; unit:string; schedule:Schedule};
export type Habit = {
  id:string; name:string; description:string; icon:string; color:string; category:string;
  type:TrackingType; target:number; unit:string; schedule:Schedule; startDate:string;
  archivedAt?:string; archivePeriods?:{from:string;to?:string}[]; reminder?:string; createdAt:string; versions:HabitVersion[];
};
export type Entry = {id:string; habitId:string; date:string; value:number; updatedAt:string};
export type Preferences = {id:'preferences'; theme:'light'|'dark'|'system'; notifications:boolean; categories:string[]; onboarded:boolean};
export type HabitInput = Omit<Habit,'id'|'createdAt'|'versions'|'archivedAt'>;
export type Progress = {done:number; total:number; percentage:number};
