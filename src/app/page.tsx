import { getHoneys } from '@/lib/shopify';
import Experience from '@/components/Experience';

export default async function Home() {
  const { honeys, live } = await getHoneys();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bal raw Turkish honeys',
    itemListElement: honeys.map((h, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: `${h.name} honey`,
        image: `https://bal-honey-two.vercel.app${h.image}`,
        description: `Raw ${h.name.toLowerCase()} honey from ${h.origin}, Turkey.`,
        offers: { '@type': 'Offer', price: h.price.toFixed(2), priceCurrency: h.currency, availability: 'https://schema.org/InStock' },
      },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header id="top-bar">
          <a className="logo" href="#top" aria-label="Bal, back to the top">BAL</a>
          <nav className="pill" aria-label="Main"><a href="#honeys" aria-current="page">Our honey</a><a href="#s2">The hives</a><a href="#recipes">Recipes</a><a href="#foot">Contact</a></nav>
          <div className="right"><span className="lang"><b>EN</b> / TR / UK</span><a className="shop" href="#tray">Shop honey</a></div>
        </header>
      <div className="story" id="story"><div className="stagebox" id="stagebox">
<div className="prog" id="prog" aria-label="Chapter 1 of 7"><span className="n">01</span><span>/ 07</span><i className="on"></i><i></i><i></i><i></i><i></i><i></i></div>
<section className="hero" aria-label="Bal, Turkish honey">
        <div className="veil" aria-hidden="true"></div><div className="fade" aria-hidden="true"></div>
        <div className="pollen" id="pollen" aria-hidden="true"></div>
      
        <div className="copy">
          <small>RAW HONEY FROM THE TURKISH HILLS</small>
          <h1>Slow<br />gold.</h1>
          <p>Six honeys, light to dark, from orange groves to chestnut forests.</p>
        </div>
      
        <div className="stage" aria-hidden="true">
          <div className="glow"></div>
          
          
        </div>
      
        <div className="tag"><em>Pure sweetness.</em><span>FROM ANTALYA&apos;S GROVES.<br />INTO YOUR KITCHEN.</span></div>
      
        <div className="chap"><span>01</span><i></i><span>THE BEE</span></div>
        <div className="scroll"><span>SCROLL</span><i></i></div>
        <div className="media"><button type="button" id="play" aria-pressed="true">Pause</button><button type="button" id="snd" aria-pressed="false">Sound off</button></div>
      </section>
      
      
      
      <section className="sec two s2" id="s2">
        <div>
          <p className="kick"><span>02</span><i></i><span>THE HIVE</span></p>
          <h2>Every drop<br />starts here.</h2>
          <p className="lead">A bee visits about a hundred flowers on one trip. It takes a whole hive a season to fill this comb, cell by cell.</p>
          <p style={{marginTop:'34px'}}><a className="shop" href="#tray">Taste the season</a></p>
        </div>
        <div className="comb" id="landing"><img src="/img/comb-nodrop.webp" alt="A piece of glossy honeycomb dripping honey" width="1000" height="558" /></div>
      </section>
      
      
      <section className="sec ramp" id="honeys">
        <div className="two">
          <div>
            <p className="kick"><span>03</span><i></i><span>SIX HONEYS</span></p>
            <h2>From pale gold<br />to almost black.</h2>
            <p className="lead">Colour tells you the taste. The lighter, the more floral. The darker, the deeper and more bitter.</p>
          </div>
          <div className="bigjar" id="bigjar"><img className="jarimg" src="/img/jar-empty.webp" alt="A glass jar of honey with a wooden dipper" width="800" height="837" /><div className="dwrap under"><div className="body"><img className="dp" src="/img/dipper-amber.webp" alt="" /></div></div><svg className="strand" id="strand" aria-hidden="true"><defs><linearGradient id="sg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#9A3A05" /><stop offset=".22" stopColor="#D2620A" /><stop offset=".45" stopColor="#F7900C" /><stop offset=".6" stopColor="#E5740A" /><stop offset="1" stopColor="#8A3204" /></linearGradient><radialGradient id="mg" cx=".45" cy=".35" r=".6"><stop offset="0" stopColor="#FFB13A" /><stop offset=".35" stopColor="#F0800A" /><stop offset=".8" stopColor="#C95A08" stopOpacity=".85" /><stop offset="1" stopColor="#B84E06" stopOpacity="0" /></radialGradient></defs><ellipse id="sr1" fill="none" stroke="#FFB54A" opacity="0" /><ellipse id="sr2" fill="none" stroke="#FFB54A" opacity="0" /><ellipse id="spool" fill="url(#mg)" opacity="0" /><path id="sp" fill="url(#sg)" opacity=".96" /><path id="sh" fill="none" stroke="#FFD58A" strokeLinecap="round" opacity="0" /><g id="sdrops"></g></svg><div className="dwrap over"><img className="dp" src="/img/dipper-amber.webp" alt="" /></div><span className="rip r1"></span><span className="rip r2"></span><span className="rip r3"></span></div>
        </div>
        <div className="jars" id="jars"></div>
        <div className="scale"><span>LIGHT &amp; FLORAL</span><span>DARK &amp; BOLD</span></div>
      </section>
      
      
      <section className="sec film" id="film">
        <div className="stage4">
          <video id="pour" src="/img/honey-pour.mp4" muted playsInline preload="none" aria-label="Honey flowing slowly from a wooden dipper"></video>
          <div className="shade"></div>
          <div className="ftxt" id="ftxt">
            <p className="kick" style={{color:'#FFE7B8'}}><span>04</span><i style={{background:'#FFE7B866'}}></i><span>THE HARVEST</span></p>
            <h2>We wait.<br />The honey decides.</h2>
            <p className="lead">No heating, no filtering, no blending. We take only what the hive can spare, once a year.</p>
          </div>
        </div>
        <div className="honeyedge" aria-hidden="true"><canvas id="hcv"></canvas></div>
      </section>
</div></div>
      
      
      <section className="sec tray" id="tray">
        <div>
          <p className="kick"><span>05</span><i></i><span>YOUR TASTING TRAY</span></p>
          <h2>Taste them<br />side by side.</h2>
          <p className="lead">Pick three, four or six small jars. Mix light and dark, then taste them in order.</p>
          <div className="opts" id="opts"></div>
        </div>
        <aside className="board" aria-live="polite">
          <h3>Your tray</h3>
          <div className="sizes" id="sizes"></div>
          <div className="wood" id="wood"></div>
          <p id="left" style={{margin:'16px 0 0',fontWeight:'300'}}></p>
          <div className="sum"><span>Total</span><span id="sum"></span></div>
          <button className="shop" id="add" type="button">Check out tray</button>
          <p id="cartmsg" className="cartmsg" role="status"></p>
          {live && (
            <p className="demonote">Demo store: enter the password <b>{process.env.SHOPIFY_DEMO_PASSWORD ?? 'bal'}</b> on the Shopify page. Payments are test-only, no real orders.</p>
          )}
        </aside>
      </section>
      
      
      <section className="sec recipes" id="recipes">
        <p className="kick"><span>06</span><i></i><span>ON YOUR TABLE</span></p>
        <h2>A spoon of it.</h2>
        <div className="rgrid">
          <div className="rc"><div className="arch"><img src="/img/rec-yoghurt.webp" alt="Bowl of thick yoghurt with pine honey and walnuts" width="720" height="960" loading="lazy" /></div><b>Breakfast yoghurt</b><small>Pine honey · 5 minutes</small></div>
          <div className="rc"><div className="arch"><img src="/img/rec-figs.webp" alt="White cheese and fresh figs drizzled with thyme honey" width="720" height="960" loading="lazy" /></div><b>Cheese and figs</b><small>Thyme honey · 10 minutes</small></div>
          <div className="rc"><div className="arch"><img src="/img/rec-bread.webp" alt="Chestnut honey dripping over buttered sourdough bread" width="720" height="960" loading="lazy" /></div><b>Warm bread</b><small>Chestnut honey · 2 minutes</small></div>
        </div>
      </section>
      
      
      <footer className="f" id="foot">
        <canvas className="combbg" id="combbg" aria-hidden="true"></canvas><canvas className="combbg" id="combtop" aria-hidden="true"></canvas>
        <div className="fgrid">
          <div><h2>A letter each harvest.</h2><form id="nl"><label htmlFor="em" style={{position:'absolute',left:'-9999px'}}>Email</label><input id="em" type="email" placeholder="Your email" required /><button className="shop" type="submit" style={{background:'#E9A92E',color:'#3B2210',border:'0',font:'500 16px Jost',cursor:'pointer'}}>Subscribe</button></form><p id="nlmsg" style={{margin:'12px 0 0',fontWeight:'300'}}></p></div>
          <ul><li><a href="#honeys">Our honey</a></li><li><a href="#tray">Tasting trays</a></li><li><a href="#recipes">Recipes</a></li><li><a href="#s2">The hives</a></li></ul>
          <ul><li>Delivery</li><li>FAQ</li><li>Contact</li><li>Instagram</li></ul>
        </div>
        <p className="word" aria-hidden="true">Bal</p>
        <div className="small"><span>Bal · Raw Turkish honey</span><span className="combhint">Move over the comb to fill it with honey.</span><span>Portfolio concept by Yuliia Khalakhan. Shopify test store, no real orders.</span></div>
      </footer>
      <div className="bsh" id="bsh" aria-hidden="true"></div>
      <div className="drip" id="drip" aria-hidden="true"><img className="hang" src="/img/drop-amber.webp" alt="" /><img className="free" src="/img/drop-free-amber.webp" alt="" /></div>
      <div className="fly" id="fly" aria-hidden="true"><div className="bee" id="bee"><div className="vib">
      <img className="w wr ghost" src="/img/wing-b.webp" alt="" /><img className="w wr" src="/img/wing-b.webp" alt="" />
      <img className="body" src="/img/bee-body2.webp" alt="" />
      <img className="w wl ghost" src="/img/wing-a.webp" alt="" /><img className="w wl" src="/img/wing-a.webp" alt="" />
      </div></div></div>
      <Experience honeys={honeys} live={live} />
    </>
  );
}
