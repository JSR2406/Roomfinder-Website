import { test } from "node:test"
import assert from "node:assert/strict"
import { DEFAULT_FILTERS,LISTINGS,filterListings,findListing,readFavorites,toggleFavorite,clearFavorites,clearLegacyCredentials,FAVORITES_KEY } from "../src/app/data/review.ts"
const store=()=>{
 const data=new Map<string,string>()
 return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>{data.delete(k)}}
}
test("all sample data explicitly invented, no contacts or links",()=>{
 assert.equal(LISTINGS.length,6)
 for(const p of LISTINGS){assert.match(p.id,/^demo-/);assert.match(p.title,/^Sample /); assert.ok(!("owner" in p)&&!("address" in p));assert.match(p.sampleAvailability,/^example /)}
 assert.equal(findListing("unknown"),undefined)
})
test("search, budget, type, amenity and illustrative availability combine",()=>{
 const matches=filterListings({...DEFAULT_FILTERS,query:"AKURDI",maxRent:"8000",type:"Boys hostel",amenity:"Meals",sampleOpen:true})
 assert.deepEqual(matches.map(p=>p.id),["demo-1"])
 assert.deepEqual(filterListings({...DEFAULT_FILTERS,maxRent:"Infinity"}),[])
 assert.deepEqual(filterListings({...DEFAULT_FILTERS,maxRent:"-1"}),[])
 assert.deepEqual(filterListings({...DEFAULT_FILTERS,type:"unknown"}),[])
 assert.deepEqual(filterListings({...DEFAULT_FILTERS,sort:"rent-desc"}).map(p=>p.rent),[12000,10000,9000,8500,7500,6000])
})
test("only valid sample favorites stored, independent stores and reload",()=>{
 const a=store(),b=store()
 assert.deepEqual(toggleFavorite(a,"demo-1"),["demo-1"])
 assert.deepEqual(readFavorites(a),["demo-1"]);assert.deepEqual(readFavorites(b),[])
 assert.deepEqual(filterListings({...DEFAULT_FILTERS,favoritesOnly:true},readFavorites(a)).map(p=>p.id),["demo-1"])
 assert.throws(()=>toggleFavorite(a,"private-email@example.invalid"))
 assert.deepEqual(readFavorites(a),["demo-1"]);assert.deepEqual(toggleFavorite(a,"demo-1"),[])
 clearFavorites(a);assert.deepEqual(readFavorites(a),[])
})
test("corrupt and oversized stored values fail closed without leaking",()=>{
 const a=store();a.setItem(FAVORITES_KEY,"invalid");assert.throws(()=>readFavorites(a))
 a.setItem(FAVORITES_KEY,JSON.stringify(["unknown"]));assert.throws(()=>toggleFavorite(a,"demo-1"))
 a.setItem(FAVORITES_KEY,"x".repeat(1025));assert.throws(()=>readFavorites(a))
 clearFavorites(a);assert.deepEqual(readFavorites(a),[])
})
test("failed write surfaces, legacy cleanup deletes only two known keys",()=>{
 const a=store()
 assert.throws(()=>toggleFavorite({...a,setItem:()=>{throw Error("quota")}},"demo-1"))
 a.setItem("rf_users","synthetic legacy");a.setItem("rf_current_user","synthetic legacy")
 a.setItem("unrelated","keep")
 clearLegacyCredentials({removeItem:a.removeItem})
 assert.equal(a.getItem("rf_users"),null);assert.equal(a.getItem("rf_current_user"),null);assert.equal(a.getItem("unrelated"),"keep")
})

import { readFileSync } from "node:fs"
test("active entrypoint has no live account, messaging, image or contact provider",()=>{
 const source=["src/app/App.tsx","src/app/data/review.ts","src/main.tsx","src/styles/index.css","src/app/routes.tsx","src/app/data/auth.tsx","src/app/data/messaging.tsx"].map(p=>readFileSync(p,"utf8")).join("\n")
 assert.doesNotMatch(source,/https?:\/\/|mailto:|tel:|\bfetch\s*\(|XMLHttpRequest|type=["']password/)
 assert.doesNotMatch(source,/localStorage\.(getItem|setItem)/)
 assert.match(source,/Illustrative review demo/)
 assert.match(source,/Page unavailable/)
})
