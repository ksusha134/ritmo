import {describe,it,expect} from 'vitest';
import type {Habit,Entry} from '../src/types';
import {addDays,fromISO,toISO,firstDayOfWeek} from '../src/lib/dates';
import {scheduled,dailyProgress,rangeProgress,habitStreak,longestStreak,achievements,entrySuccess} from '../src/lib/metrics';
const habit=(p:Partial<Habit>={}):Habit=>({id:'a',name:'Test',description:'',icon:'target',color:'#8878e8',category:'Тест',type:'boolean',target:1,unit:'раз',schedule:{type:'daily'},startDate:'2026-11-01',createdAt:'2026-11-01T00:00:00Z',versions:[{from:'2026-11-01',type:'boolean',target:1,unit:'раз',schedule:{type:'daily'}}],...p});
const entry=(date:string,value=1,id='a'):Entry=>({id:`${id}:${date}`,habitId:id,date,value,updatedAt:'2026-11-01T00:00:00Z'});
describe('local calendar dates',()=>{
  it('handles month boundary and leap year without UTC rounding',()=>{expect(addDays('2024-02-28',1)).toBe('2024-02-29');expect(addDays('2024-02-29',1)).toBe('2024-03-01');expect(toISO(fromISO('2026-11-20'))).toBe('2026-11-20')});
  it('starts week on Monday, including Sunday',()=>{expect(firstDayOfWeek('2026-11-22')).toBe('2026-11-16');expect(firstDayOfWeek('2026-11-16')).toBe('2026-11-16')});
});
describe('scheduling and real progress',()=>{
  it('does not count future or pre-start dates',()=>{const h=habit({startDate:'2026-11-19',versions:[{from:'2026-11-19',type:'boolean',target:1,unit:'раз',schedule:{type:'daily'}}]});expect(rangeProgress([h],[entry('2026-11-19')],'2026-11-01','2026-11-30','2026-11-20')).toEqual({done:1,total:2,percentage:50})});
  it('only counts scheduled weekdays',()=>{const h=habit({schedule:{type:'weekdays',days:[1,3,5]},versions:[{from:'2026-11-01',type:'boolean',target:1,unit:'раз',schedule:{type:'weekdays',days:[1,3,5]}}]});expect(scheduled(h,'2026-11-16')).toBe(true);expect(scheduled(h,'2026-11-17')).toBe(false);expect(rangeProgress([h],[entry('2026-11-16'),entry('2026-11-17')],'2026-11-16','2026-11-20','2026-11-20')).toEqual({done:1,total:3,percentage:33})});
  it('preserves archived intervals after restoration',()=>{const h=habit({archivePeriods:[{from:'2026-11-10',to:'2026-11-15'}]});expect(scheduled(h,'2026-11-09')).toBe(true);expect(scheduled(h,'2026-11-12')).toBe(false);expect(scheduled(h,'2026-11-15')).toBe(true)});
  it('stores only actual value and respects maximum-limit successes',()=>{const h=habit({type:'limit',target:30,unit:'мин',versions:[{from:'2026-11-01',type:'limit',target:30,unit:'мин',schedule:{type:'daily'}}]});expect(entrySuccess(h,'2026-11-16',entry('2026-11-16',20))).toBe(true);expect(entrySuccess(h,'2026-11-16',entry('2026-11-16',35))).toBe(false);expect(entrySuccess(h,'2026-11-16',undefined)).toBe(false)});
  it('keeps historic thresholds when targets change',()=>{const h=habit({type:'quantity',target:2000,unit:'мл',versions:[{from:'2026-11-01',type:'quantity',target:1000,unit:'мл',schedule:{type:'daily'}},{from:'2026-11-20',type:'quantity',target:2000,unit:'мл',schedule:{type:'daily'}}]});expect(entrySuccess(h,'2026-11-19',entry('2026-11-19',1000))).toBe(true);expect(entrySuccess(h,'2026-11-20',entry('2026-11-20',1000))).toBe(false)});
  it('allows todays unfinished task without breaking the previous streak',()=>{const h=habit({startDate:'2026-11-17',versions:[{from:'2026-11-17',type:'boolean',target:1,unit:'раз',schedule:{type:'daily'}}]});const entries=[entry('2026-11-17'),entry('2026-11-18'),entry('2026-11-19')];expect(habitStreak(h,entries,'2026-11-20')).toBe(3);expect(longestStreak(h,entries,'2026-11-20')).toBe(3);expect(dailyProgress([h],entries,'2026-11-20').percentage).toBe(0)});
  it('does not manufacture achievements without data',()=>{expect(achievements([],[],'2026-11-20').every(a=>!a.unlocked)).toBe(true)});
});
