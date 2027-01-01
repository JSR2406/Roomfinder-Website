import { useEffect, useMemo, useState } from "react";
import { LISTINGS,TYPES,DEFAULT_FILTERS,findListing,filterListings,readFavorites,toggleFavorite,clearFavorites,clearLegacyCredentials,type Filters,type Listing } from "./data/review";

const money=(n:number)=>"₹"+n.toLocaleString("en-IN")
function cardTitle(p:Listing) { return p.type==="Shared flat"?"FLAT":"HOSTEL" }
export default function App() {
  const [filters,setFilters]=useState<Filters>(DEFAULT_FILTERS)
  const [favorites,setFavorites]=useState<string[]>([])
  const [error,setError]=useState("")
  const [notice,setNotice]=useState("")
  const [route,setRoute]=useState(window.location.pathname)
  useEffect(()=>{
    const onPop=()=>setRoute(window.location.pathname)
    window.addEventListener("popstate",onPop)
    try {setFavorites(readFavorites(window.sessionStorage))} catch {setError("Favorites could not be read. Clear this tab's favorites to restart.")}
    return ()=>window.removeEventListener("popstate",onPop)
  },[])
  function navigate(path:string) {window.history.pushState(null,"",path);setRoute(path);window.scrollTo(0,0)}
  function favorite(id:string) {
    try {setFavorites(toggleFavorite(window.sessionStorage,id));setError("")}
    catch {setError("Favorites were not saved. Local storage may be unavailable or invalid.")}
  }
  function clear() {
    try {clearFavorites(window.sessionStorage);setFavorites([]);setError("");setNotice("Favorites cleared.")}
    catch {setError("Favorites could not be cleared.")}
  }
  function legacyClear() {
    try {clearLegacyCredentials(window.localStorage);setNotice("Old demo sign-in storage cleared in this browser.");setError("")}
    catch {setError("Old demo sign-in storage could not be cleared.")}
  }
  const update=<K extends keyof Filters>(key:K,value:Filters[K])=>setFilters(prev=>({...prev,[key]:value}))
  const matches=useMemo(()=>filterListings(filters,favorites),[filters,favorites])
  const selected=route.startsWith("/property/")?findListing(route.slice(10)):undefined
  const browsing=route==="/"||route==="/search"
  return <div className="shell">
    <header className="header"><button className="brand" onClick={()=>navigate("/")}>⌂ RoomFinder</button><nav><button onClick={()=>navigate("/search")}>Browse examples</button><button onClick={()=>{update("favoritesOnly",true);navigate("/search")}}>Saved ({favorites.length})</button></nav></header>
    <main>
      <aside className="banner" role="note"><strong>Illustrative review demo.</strong> All listings, prices, amenities and availability are invented. No actual properties, verification, bookings, messaging, contact details or accounts. Use no personal information.</aside>
      {error&&<p role="alert" className="error">{error}</p>}
      {notice&&<p role="status" className="notice">{notice}</p>}
      {browsing ? <>
        <section className="hero"><div className="eyebrow">LOCAL SEARCH WORKSPACE</div><h1>Find the room that fits your budget.</h1><p>Explore six invented accommodation examples in Pune-area categories. Compare monthly rent, deposit and amenities, then save favorites for this browser tab.</p></section>
        <section className="filters" aria-label="Filter sample listings">
          <label>Search area or sample title<input maxLength={80} placeholder="e.g. Akurdi" value={filters.query} onChange={e=>update("query",e.target.value)} /></label>
          <label>Property type<select value={filters.type} onChange={e=>update("type",e.target.value)}><option value="all">All types</option>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
          <label>Max monthly rent (₹)<input type="number" min={1} max={100000} value={filters.maxRent} onChange={e=>update("maxRent",e.target.value)} /></label>
          <label>Amenity<select value={filters.amenity} onChange={e=>update("amenity",e.target.value)}>{["all","Wi-Fi","Meals","Laundry","Kitchen","Parking"].map(a=><option key={a} value={a}>{a==="all"?"Any amenity":a}</option>)}</select></label>
          <label>Sort<select value={filters.sort} onChange={e=>update("sort",e.target.value)}><option value="rent-asc">Rent: low to high</option><option value="rent-desc">Rent: high to low</option></select></label>
          <label className="check"><input type="checkbox" checked={filters.sampleOpen} onChange={e=>update("sampleOpen",e.target.checked)}/> Example-open only</label>
          <label className="check"><input type="checkbox" checked={filters.favoritesOnly} onChange={e=>update("favoritesOnly",e.target.checked)}/> Saved only</label>
          <button onClick={()=>setFilters(DEFAULT_FILTERS)}>Reset filters</button>
        </section>
        <div className="results"><h2>{matches.length} sample listing{matches.length===1?"":"s"}</h2><span>Not a live inventory feed</span></div>
        {matches.length===0?<p className="empty">No example matches. Change the filters or reset them.</p>:<section className="grid">{matches.map(p=><article key={p.id} className="card">
          <div className="illustration" aria-hidden="true"><span>{cardTitle(p)}</span><span>▤</span></div>
          <div className="cardbody"><span className="tag">Synthetic · {p.sampleAvailability}</span><h3>{p.title}</h3><p>{p.area} • {p.type}</p><strong>{money(p.rent)} <small>/ month example</small></strong><p>Deposit: {money(p.deposit)} (example)</p><div className="amenities">{p.amenities.map(a=><span key={a}>{a}</span>)}</div><div className="actions"><button className="primary" onClick={()=>navigate("/property/"+p.id)}>Compare details</button><button aria-pressed={favorites.includes(p.id)} onClick={()=>favorite(p.id)}>{favorites.includes(p.id)?"♥ Saved":"♡ Save"}</button></div></div>
        </article>)}</section>}
      </> : selected ? <section className="detail"><button onClick={()=>navigate("/search")}>← Back to examples</button><p className="tag">Synthetic · {selected.sampleAvailability}</p><h1>{selected.title}</h1><p>{selected.area} • {selected.type}</p><h2>{money(selected.rent)} / month (example)</h2><p>Example deposit: {money(selected.deposit)}</p><h3>Illustrative amenities</h3><div className="amenities">{selected.amenities.map(a=><span key={a}>{a}</span>)}</div><p className="banner">Availability, address and owner identity are not verified. Contact information, reservations and visits are unavailable in this demo.</p><button className="primary" aria-pressed={favorites.includes(selected.id)} onClick={()=>favorite(selected.id)}>{favorites.includes(selected.id)?"♥ Saved":"♡ Save example"}</button></section> : <section className="detail"><h1>Page unavailable</h1><p>This sample listing or old account/contact route is unavailable. Real sign-in and messaging are not implemented.</p><button onClick={()=>navigate("/search")}>Browse examples</button></section>}
    </main>
    <footer><p>Favorites store only sample IDs in this tab, usually until closed; duplicated/opener tabs can start with a copy. No accounts, tracking, network requests or real contact data.</p><button onClick={clear}>Clear favorites</button><button onClick={legacyClear}>Clear old demo sign-in storage</button></footer>
  </div>
}
