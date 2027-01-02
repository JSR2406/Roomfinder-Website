export const TYPES = ["Boys hostel","Girls hostel","Shared flat"] as const
export type ListingType = typeof TYPES[number]
export type Listing = Readonly<{
  id: string; title: string; type: ListingType; area: string; rent: number;
  deposit: number; amenities: readonly string[]; sampleAvailability: "example open"|"example full";
}>
// Invented examples, intentionally no property addresses, people, external images or contacts.
export const LISTINGS: readonly Listing[] = [
  {id:"demo-1",title:"Sample hostel A",type:"Boys hostel",area:"Akurdi",rent:6000,deposit:6000,amenities:["Wi-Fi","Meals"],sampleAvailability:"example open"},
  {id:"demo-2",title:"Sample hostel B",type:"Girls hostel",area:"Chinchwad",rent:7500,deposit:7500,amenities:["Wi-Fi","Laundry"],sampleAvailability:"example open"},
  {id:"demo-3",title:"Sample flat C",type:"Shared flat",area:"Nigdi",rent:12000,deposit:24000,amenities:["Kitchen","Parking"],sampleAvailability:"example full"},
  {id:"demo-4",title:"Sample hostel D",type:"Boys hostel",area:"Pimpri",rent:8500,deposit:8500,amenities:["Meals","Laundry"],sampleAvailability:"example full"},
  {id:"demo-5",title:"Sample flat E",type:"Shared flat",area:"Bhosari",rent:10000,deposit:20000,amenities:["Kitchen","Wi-Fi"],sampleAvailability:"example open"},
  {id:"demo-6",title:"Sample hostel F",type:"Girls hostel",area:"Akurdi",rent:9000,deposit:9000,amenities:["Wi-Fi","Parking"],sampleAvailability:"example full"},
]
export interface Filters {query:string; type:string; maxRent:string; amenity:string; sampleOpen:boolean; sort:string; favoritesOnly:boolean}
export const DEFAULT_FILTERS: Filters={query:"",type:"all",maxRent:"20000",amenity:"all",sampleOpen:false,sort:"rent-asc",favoritesOnly:false}
export const FAVORITES_KEY="rf_demo_favorites_v1"
type Store=Pick<Storage,"getItem"|"setItem"|"removeItem">
const validId=(id:unknown):id is string => typeof id==="string" && LISTINGS.some(p=>p.id===id)
export function findListing(id:string) {return LISTINGS.find(p=>p.id===id)}
export function filterListings(f:Filters, favorites:readonly string[]=[]):Listing[] {
  const q=f.query.trim().slice(0,80).toLowerCase()
  const max=/^\d{1,6}$/.test(f.maxRent)? Math.min(Number(f.maxRent),100000):NaN
  if (!Number.isFinite(max)||max<=0 || !["all",...TYPES].includes(f.type as typeof TYPES[number]|"all")) return []
  const result=LISTINGS.filter(p=> (!q || (p.title+" "+p.area+" "+p.type).toLowerCase().includes(q))
    && (f.type==="all"||p.type===f.type) && p.rent<=max
    && (f.amenity==="all"||p.amenities.includes(f.amenity))
    && (!f.sampleOpen||p.sampleAvailability==="example open")
    && (!f.favoritesOnly||favorites.includes(p.id)))
  return result.sort((a,b)=>f.sort==="rent-desc"?b.rent-a.rent:a.rent-b.rent)
}
export function readFavorites(store:Store):string[] {
  const raw=store.getItem(FAVORITES_KEY)
  if (!raw) return []
  if (raw.length>1024) throw Error("Stored favorites exceed limits.")
  const parsed:unknown=JSON.parse(raw)
  if (!Array.isArray(parsed)||parsed.length>LISTINGS.length||!parsed.every(validId)) throw Error("Invalid local favorites.")
  return [...new Set(parsed)]
}
export function toggleFavorite(store:Store,id:string):string[] {
  if (!validId(id)) throw Error("Unknown sample listing.")
  const entries=readFavorites(store)
  const next=entries.includes(id)?entries.filter(item=>item!==id):[...entries,id]
  store.setItem(FAVORITES_KEY,JSON.stringify(next))
  return next
}
export function clearFavorites(store:Store) {store.removeItem(FAVORITES_KEY)}
// Do not read or propagate historical plaintext account objects.
export function clearLegacyCredentials(store:Pick<Storage,"removeItem">) {
  store.removeItem("rf_users"); store.removeItem("rf_current_user")
}
