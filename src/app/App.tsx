import { useEffect, useMemo, useState } from "react";
import { LISTINGS,TYPES,DEFAULT_FILTERS,findListing,filterListings,readFavorites,toggleFavorite,clearFavorites,clearLegacyCredentials,type Filters,type Listing } from "./data/review";

const money=(n:number)=>"₹"+n.toLocaleString("en-IN")
function RoomIllustration({listing}:{listing:Listing}) {
  const flat=listing.type==="Shared flat";
  return <div className={"illustration "+(flat?"flat":"hostel")} aria-hidden="true">
    <div><span className="art-kicker">TYPE ILLUSTRATION</span><strong>{flat?"Shared flat":"Hostel"}</strong><span>Fictional sample</span></div>
    <svg viewBox="0 0 156 92" role="presentation" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round">
      <path d="M8 72H148M20 68V23L78 6l58 17v45"/>
      {flat?<><path d="M34 31h38v26H34zM84 31h38v26H84zM53 31v26M103 31v26M78 23v45"/><path d="M20 23h116"/></>:<><path d="M32 29h92v39H32zM45 29v39M78 29v39M111 29v39M32 46h92"/><path d="M20 23h116"/></>}
      <path d="M4 76h148M19 82h118" opacity=".35"/>
    </svg>
  </div>
}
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
    <a className="skip" href="#main">Skip to content</a>
    <header className="header"><button className="brand" onClick={()=>{setFilters(DEFAULT_FILTERS);navigate("/")}}><img src="/mark.svg" alt="" width="38" height="38"/>Room<span>Finder.</span></button><nav aria-label="Primary"><button onClick={()=>{setFilters(DEFAULT_FILTERS);navigate("/search")}}>Browse examples</button><button onClick={()=>{setFilters({...DEFAULT_FILTERS,favoritesOnly:true});navigate("/search")}}>Saved ({favorites.length})</button></nav></header>
    <main id="main" tabIndex={-1}>
      <aside className="banner" role="note"><strong>Illustrative review demo.</strong> All listings, prices, amenities and availability are invented. No actual properties, verification, bookings, messaging, contact details or accounts. Use no personal information.</aside>
      {error&&<p role="alert" className="error">{error}</p>}
      {notice&&<p role="status" className="notice">{notice}</p>}
      {browsing ? <>
        <section className="hero"><div><div className="eyebrow">01 / YOUR RENTAL EXPLORER</div><h1>Find a better fit<br/>for your budget.</h1><p>Explore fictional Pune-area accommodation examples. Compare rent, deposit and amenities, then keep a shortlist in this browser tab.</p></div><aside className="hero-note"><span className="eyebrow">BROWSE IN CONFIDENCE</span><strong>{LISTINGS.length} sample listings</strong><span>Zero real listings. No account required. No provider access.</span><div className="hero-note-rule"/></aside></section>
        <div className="workspace"><section className="filters" aria-label="Filter sample listings">
          <div className="filter-head"><h2>Narrow the options</h2><button onClick={()=>setFilters(DEFAULT_FILTERS)}>Reset filters</button></div>
          <label>Search area or sample title<input maxLength={80} placeholder="e.g. Akurdi" value={filters.query} onChange={e=>update("query",e.target.value)} /></label>
          <label>Property type<select value={filters.type} onChange={e=>update("type",e.target.value)}><option value="all">All types</option>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
          <label>Max monthly rent (₹)<input type="number" min={1} max={100000} value={filters.maxRent} onChange={e=>update("maxRent",e.target.value)} /></label>
          <label>Amenity<select value={filters.amenity} onChange={e=>update("amenity",e.target.value)}>{["all","Wi-Fi","Meals","Laundry","Kitchen","Parking"].map(a=><option key={a} value={a}>{a==="all"?"Any amenity":a}</option>)}</select></label>
          <label>Sort<select value={filters.sort} onChange={e=>update("sort",e.target.value)}><option value="rent-asc">Rent: low to high</option><option value="rent-desc">Rent: high to low</option></select></label>
          <label className="check"><input type="checkbox" checked={filters.sampleOpen} onChange={e=>update("sampleOpen",e.target.checked)}/> Example-open only</label>
          <label className="check"><input type="checkbox" checked={filters.favoritesOnly} onChange={e=>update("favoritesOnly",e.target.checked)}/> Saved only</label>
        </section>
        <div className="results-panel"><div className="results"><h2 role="status">{matches.length} sample listing{matches.length===1?"":"s"}</h2><span>Not a live inventory feed</span></div>
        {matches.length===0?<div className="empty"><h3>No example matches.</h3><p>Try another locality, property type or budget.</p><button className="primary" onClick={()=>setFilters(DEFAULT_FILTERS)}>Reset filters</button></div>:<section className="grid">{matches.map(p=><article key={p.id} className="card">
          <RoomIllustration listing={p}/>
          <div className="cardbody"><span className="tag">Synthetic · {p.sampleAvailability}</span><h3>{p.title}</h3><p>{p.area} • {p.type}</p><div className="rent"><strong>{money(p.rent)}</strong><small>/ month example</small></div><p className="deposit">Example deposit <strong>{money(p.deposit)}</strong></p><div className="amenities">{p.amenities.map(a=><span key={a}>{a}</span>)}</div><div className="actions"><button className="primary" onClick={()=>navigate("/property/"+p.id)}>Compare details</button><button aria-label={(favorites.includes(p.id)?"Remove saved ":"Save ")+p.title} aria-pressed={favorites.includes(p.id)} onClick={()=>favorite(p.id)}>{favorites.includes(p.id)?"Saved":"Save"}</button></div></div>
        </article>)}</section>}</div></div>
      </> : selected ? <section className="detail"><button onClick={()=>navigate("/search")}>← Back to examples</button><div className="detail-grid"><div><p className="tag">Synthetic · {selected.sampleAvailability}</p><h1>{selected.title}</h1><p>{selected.area} • {selected.type}</p><RoomIllustration listing={selected}/><h3>Illustrative amenities</h3><div className="amenities">{selected.amenities.map(a=><span key={a}>{a}</span>)}</div></div><aside className="breakdown"><p className="eyebrow">FICTIONAL COST BREAKDOWN</p><dl><div><dt>Monthly rent</dt><dd>{money(selected.rent)}</dd></div><div><dt>Example deposit</dt><dd>{money(selected.deposit)}</dd></div><div className="total"><dt>First month + deposit</dt><dd>{money(selected.rent+selected.deposit)}</dd></div></dl><p>Calculated from these invented sample values only. Not a quote and does not include other fees.</p><button className="primary" aria-pressed={favorites.includes(selected.id)} onClick={()=>favorite(selected.id)}>{favorites.includes(selected.id)?"Saved example":"Save example"}</button></aside></div><p className="banner">Availability, address and owner identity are not verified. Contact information, reservations and visits are unavailable in this demo.</p></section> : <section className="detail"><h1>Page unavailable</h1><p>This sample listing or old account/contact route is unavailable. Real sign-in and messaging are not implemented.</p><button onClick={()=>navigate("/search")}>Browse examples</button></section>}
    </main>
    <footer><p>Favorites store only sample IDs in this tab, usually until closed; duplicated/opener tabs can start with a copy. No accounts, tracking, network requests or real contact data.</p><button onClick={clear}>Clear favorites</button><button onClick={legacyClear}>Clear old demo sign-in storage</button></footer>
  </div>
}
