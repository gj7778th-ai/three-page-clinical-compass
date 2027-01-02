import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
const state=vi.hoisted(()=>({base:{} as Record<string,unknown>,override:null as null|{body:string|null;deleted:boolean},owner:false}));
vi.mock("@tanstack/react-router",()=>({createFileRoute:()=> (options:Record<string,unknown>)=>({options,useLoaderData:()=>state.base}),Link:({children}: {children:ReactNode})=><span>{children}</span>,notFound:()=>new Error("not found")}));
vi.mock("@tanstack/react-query",()=>({useQuery:()=>({data:[]})}));
vi.mock("@/lib/owner",async original=>({...await original<typeof import("@/lib/owner")>(),useAllOverrides:()=>({data:[]}),useOverride:()=>({data:state.override}),useIsOwner:()=>state.owner}));
vi.mock("@/components/OwnerToolbar",()=>({OwnerToolbar:()=>null,Withdrawn:()=> <p>Withdrawn for readers</p>}));
vi.mock("@/components/BackToChapter",()=>({BackToChapter:()=>null}));
vi.mock("@/components/Ecg",()=>({EcgStrip:()=>null}));
import { Route } from "@/routes/emergency.$id";
const Component=Route.options.component as ComponentType;
const render=()=>renderToStaticMarkup(<Component/>);
describe("emergency saved editor content",()=>{
 it("renders valid saved corrections rather than the packaged body",()=>{
  state.base=JSON.parse(readFileSync("public/emergency/EMG-003.json","utf8"));
  state.override={body:JSON.stringify({...state.base,first30Seconds:["Saved emergency action"]}),deleted:false};state.owner=true;
  expect(render()).toContain("Saved emergency action");
 });
 it("retains the packaged body if an edit is invalid",()=>{
  state.override={body:"invalid json",deleted:false};
  expect(render()).toContain("Ensure scene safety");
 });
 it("hides withdrawn sheets from readers but retains editor access",()=>{
  state.override={body:null,deleted:true};state.owner=false;
  expect(render()).toContain("Withdrawn for readers");
  state.owner=true;expect(render()).toContain("Child found unresponsive");
 });
});
