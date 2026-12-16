import {describe,it,expect} from 'vitest';
import {matchesSearch} from '@/lib/searchSuggestions';
import {matchPictureSlots,validPicture,type PictureSlot} from '@/lib/pictureSlots';
import {blockReadingShortcut} from '@/lib/readingProtection';
const slots:PictureSlot[]=[{id:'genetics--pedigree',guide:'genetics',title:'Genetics',chapter:'Genetics',heading:'Pedigree'},{id:'cardiac--pedigree',guide:'cardiac',title:'Cardiac family history',chapter:'Cardiac',heading:'Pedigree'}];
describe('owner requested content rules',()=>{
 it('tiredness finds fatigue',()=>expect(matchesSearch('I have fatigue','tiredness')).toBe(true));
 it('search does not return unrelated topics',()=>expect(matchesSearch('I have a rash','cough')).toBe(false));
 it('exact named slot wins',()=>expect(matchPictureSlots('genetics--pedigree.png',slots).map(s=>s.id)).toEqual(['genetics--pedigree']));
 it('ambiguous heading returns alternatives instead of guessing',()=>expect(matchPictureSlots('pedigree.png',slots)).toHaveLength(2));
 it('unknown picture does not pretend to recognise a diagnosis',()=>expect(matchPictureSlots('DSC001.jpg',slots)).toHaveLength(0));
 it('limits teaching pictures to supported files under 10 MB',()=>{expect(validPicture({type:'image/png',size:50})).toBe(true);expect(validPicture({type:'image/svg+xml',size:50})).toBe(false);expect(validPicture({type:'image/jpeg',size:11*1024*1024})).toBe(false);});
 it('blocks Select All on reading pages',()=>expect(blockReadingShortcut('a',true,false)).toBe(true));
 it('allows Select All inside editing fields',()=>expect(blockReadingShortcut('a',true,true)).toBe(false));
});

import { titleKeyword } from "@/lib/highlight";
describe("index key words", () => {
  it("colours the symptom and body part", () => { expect(titleKeyword("Painful tongue")[1]).toBe("Painful tongue"); });
  it("gives every topic a coloured word", () => { expect(titleKeyword("Request for a medical certificate")[1]).not.toBe(""); });
  it("colours compound complaints", () => { expect(titleKeyword("I have a lump in my neck")[1]).toMatch(/lump/i); expect(titleKeyword("Doctor, I have pain in my knee")[1]).toBe("pain in my knee"); });
});
describe("index key words: terms over filler", () => {
  it("picks the medical term, not 'Request'", () => { expect(titleKeyword("Request for a medical certificate")[1]).toBe("medical certificate"); });
});
