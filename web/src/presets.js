function svgPi(){
  let pins="";for(let i=0;i<20;i++)for(let r=0;r<2;r++)pins+=`<rect x="${212+i*13.6}" y="${129+r*9}" width="5" height="5" rx="1" fill="#e0bd5e"/>`;
  let caps="";[[290,208],[290,300],[392,208],[392,300],[284,250],[398,250],[340,198],[340,310]].forEach(([x,y])=>caps+=`<rect x="${x-4}" y="${y-2.5}" width="8" height="5" rx="1" fill="#b7a07a"/><rect x="${x-1.5}" y="${y-2.5}" width="3" height="5" fill="#5b4a35"/>`);
  let tr="";["M200 180 H270 V215","M200 196 H262 V232","M420 240 H480 V180 H500","M420 258 H470 V320 H500","M340 312 V360 H230","M352 312 V372 H420","M300 160 V205","M380 160 V205","M200 330 H260 V290 H288","M470 160 H505"].forEach(d=>tr+=`<path d="${d}" fill="none" stroke="#1f8a66" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>`);
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Raspberry Pi 5 with AI HAT+">
  <defs>
    <radialGradient id="pb" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1b2535"/><stop offset="1" stop-color="#090d14"/></radialGradient>
    <pattern id="pg" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#26344d" stroke-width="1"/></pattern>
    <linearGradient id="pm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset=".5" stop-color="#aeb5bf"/><stop offset="1" stop-color="#7c848f"/></linearGradient>
    <linearGradient id="pc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8dde3"/><stop offset=".6" stop-color="#9aa2ac"/><stop offset="1" stop-color="#7e8690"/></linearGradient>
    <linearGradient id="ph" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#11634a"/><stop offset="1" stop-color="#0b4434"/></linearGradient>
    <filter id="ps" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="12"/></filter>
  </defs>
  <rect width="800" height="500" fill="url(#pb)"/><rect width="800" height="500" fill="url(#pg)" opacity=".55"/>
  <rect x="184" y="130" width="450" height="292" rx="16" fill="#000" opacity=".6" filter="url(#ps)"/>
  <rect x="170" y="110" width="440" height="290" rx="14" fill="#1d6e3c" stroke="#2c9050" stroke-width="2"/>
  <path d="M520 130 H540 M520 380 H540" stroke="#3aa564" stroke-width="2"/>
  <text x="528" y="300" font-family="JetBrains Mono,monospace" font-size="9" fill="#cfe9d6" transform="rotate(-90 528 300)">Raspberry Pi 5</text>
  <rect x="546" y="126" width="94" height="80" rx="3" fill="url(#pm)"/><rect x="558" y="142" width="64" height="48" rx="2" fill="#121418"/><rect x="574" y="186" width="32" height="6" fill="#121418"/>
  <rect x="552" y="222" width="88" height="68" rx="3" fill="url(#pm)"/><rect x="564" y="232" width="62" height="18" rx="2" fill="#101216"/><rect x="568" y="238" width="54" height="6" fill="#2f6fe0"/><rect x="564" y="262" width="62" height="18" rx="2" fill="#101216"/><rect x="568" y="268" width="54" height="6" fill="#2f6fe0"/>
  <rect x="552" y="304" width="88" height="68" rx="3" fill="url(#pm)"/><rect x="564" y="314" width="62" height="18" rx="2" fill="#101216"/><rect x="568" y="320" width="54" height="6" fill="#20242b"/><rect x="564" y="344" width="62" height="18" rx="2" fill="#101216"/><rect x="568" y="350" width="54" height="6" fill="#20242b"/>
  <rect x="214" y="392" width="38" height="18" rx="7" fill="url(#pm)"/><rect x="221" y="398" width="24" height="6" rx="3" fill="#15171b"/>
  <rect x="300" y="394" width="32" height="14" rx="3" fill="url(#pm)"/><rect x="350" y="394" width="32" height="14" rx="3" fill="url(#pm)"/>
  <path d="M184 288 H160 Q146 288 146 302 V346 Q146 360 160 360 H190" fill="none" stroke="#c98a2c" stroke-width="18"/>
  <path d="M184 288 H160 Q146 288 146 302 V346 Q146 360 160 360 H190" fill="none" stroke="#e8b25a" stroke-width="2" stroke-dasharray="3 5" opacity=".7"/>
  <rect x="180" y="349" width="16" height="22" rx="2" fill="#2a1d10"/>
  <rect x="182" y="118" width="336" height="274" rx="10" fill="url(#ph)" stroke="#1c8a64" stroke-width="2"/>
  ${tr}
  <rect x="205" y="124" width="282" height="24" rx="3" fill="#111317"/>${pins}
  <rect x="296" y="212" width="90" height="90" rx="5" fill="#0d1210" opacity=".5"/>
  <rect x="298" y="212" width="86" height="86" rx="5" fill="url(#pc)" stroke="#e7ebef" stroke-width="1.2"/>
  <text x="341" y="252" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="16" fill="#3a4048">HAILO</text>
  <text x="341" y="272" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="#4a515a">-8L</text>
  ${caps}
  <text x="204" y="372" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="17" fill="#e9f6ef">AI HAT+</text>
  <text x="204" y="386" font-family="JetBrains Mono,monospace" font-size="9" fill="#a6d8c4">13 TOPS</text>
  ${[[196,134],[504,134],[196,376],[504,376]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#cda93a"/><circle cx="${x}" cy="${y}" r="4" fill="#6f5610"/>`).join("")}
  </svg>`;
}
function svgGpu(){
  let fingers="";for(let x=232;x<=520;x+=6){if(x>258&&x<272)continue;fingers+=`<rect x="${x}" y="358" width="4" height="26" rx="1" fill="#e6bf55"/>`}
  let blades="";for(let i=0;i<20;i++)blades+=`<path d="M0 -24 Q 20 -46 9 -70" stroke="#30323a" stroke-width="7" fill="none" stroke-linecap="round" transform="translate(596 238) rotate(${i*18})"/>`;
  let dp="";for(let i=0;i<4;i++)dp+=`<rect x="99" y="${158+i*48}" width="14" height="32" rx="2" fill="#15161a"/><rect x="102" y="${163+i*48}" width="8" height="22" rx="1" fill="#2e3036"/>`;
  let nv=(x)=>{let s=`<rect x="${x}" y="134" width="78" height="16" rx="2" fill="#0f2c1c"/>`;for(let k=0;k<12;k++)s+=`<rect x="${x+5+k*6}" y="138" width="3" height="9" fill="#d8b04b"/>`;return s};
  let holes="";for(let r=0;r<2;r++)for(let c=0;c<4;c++)holes+=`<rect x="${605+c*11}" y="${128+r*10}" width="7" height="7" rx="1" fill="#2b2d33"/>`;
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="NVIDIA Quadro GV100 graphics card">
  <defs>
    <radialGradient id="gb" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1c2434"/><stop offset="1" stop-color="#080b11"/></radialGradient>
    <pattern id="gg" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#26344d" stroke-width="1"/></pattern>
    <linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe1b4"/><stop offset=".45" stop-color="#b9a066"/><stop offset="1" stop-color="#6c5a31"/></linearGradient>
    <linearGradient id="gm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d949e"/><stop offset=".5" stop-color="#e5e9ee"/><stop offset="1" stop-color="#8d949e"/></linearGradient>
    <filter id="gsh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
  </defs>
  <rect width="800" height="500" fill="url(#gb)"/><rect width="800" height="500" fill="url(#gg)" opacity=".55"/>
  <rect x="130" y="170" width="560" height="210" rx="16" fill="#000" opacity=".6" filter="url(#gsh)"/>
  ${nv(250)}${nv(344)}
  <rect x="598" y="122" width="56" height="30" rx="3" fill="#111216"/>${holes}
  <rect x="122" y="316" width="556" height="44" rx="4" fill="#163224" stroke="#24563c"/>
  ${fingers}
  <rect x="120" y="148" width="560" height="176" rx="16" fill="url(#gs)" stroke="#f6e9c4" stroke-opacity=".45" stroke-width="1.5"/>
  <path d="M140 170 H498 L520 192 V292 L498 308 H140 Z" fill="#111217"/>
  <path d="M190 170 L240 308 M250 170 L300 308" stroke="#1b1d23" stroke-width="12"/>
  <text x="160" y="204" font-family="Chakra Petch,sans-serif" font-weight="600" font-size="14" letter-spacing="5" fill="#c9b37a">NVIDIA</text>
  <text x="160" y="288" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="30" letter-spacing="5" fill="#eadcb0">QUADRO GV100</text>
  <circle cx="596" cy="238" r="76" fill="#0a0b0e" stroke="#3a3b42" stroke-width="4"/>
  ${blades}
  <circle cx="596" cy="238" r="25" fill="#1e1f25" stroke="#44454d" stroke-width="2"/><circle cx="596" cy="238" r="9" fill="#c9b37a"/>
  <rect x="92" y="108" width="26" height="298" rx="3" fill="url(#gm)"/><rect x="86" y="100" width="38" height="14" rx="3" fill="url(#gm)"/>
  ${dp}
  </svg>`;
}
function svgEngine(){
  let slots="";for(let i=0;i<30;i++)slots+=`<rect x="${46+i*24}" y="16" width="14" height="24" rx="3" fill="#16181c"/>`;
  let fins="";for(let i=0;i<47;i++)fins+=`<line x1="${168+i*10}" y1="407" x2="${168+i*10}" y2="449" stroke="#2c2f35" stroke-width="2"/>`;
  let coils="";for(let i=0;i<4;i++)coils+=`<rect x="${300+i*58}" y="228" width="38" height="84" rx="9" fill="#1c1f26" stroke="#3b404a" stroke-width="2"/><circle cx="${319+i*58}" cy="246" r="6" fill="#2f333c"/>`;
  let rust=[[109,126,4.5],[114,141,5],[129,121,3.5],[134,142,4],[124,148,3],[105,136,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f1f3ea" opacity=".9"/>`).join("");
  return `<svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Car engine bay">
  <defs>
    <linearGradient id="eb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a20"/><stop offset="1" stop-color="#0b0d11"/></linearGradient>
    <linearGradient id="ec" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d434d"/><stop offset="1" stop-color="#20242b"/></linearGradient>
    <linearGradient id="ep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a0f14"/><stop offset="1" stop-color="#a52633"/></linearGradient>
    <linearGradient id="ep2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#4a0f14"/><stop offset="1" stop-color="#a52633"/></linearGradient>
    <linearGradient id="el" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#dcdad0"/><stop offset="1" stop-color="#a9a79d"/></linearGradient>
  </defs>
  <rect width="800" height="500" fill="url(#eb)"/>
  <rect width="800" height="58" fill="#090a0d"/>${slots}
  <path d="M0 58 H76 L66 500 H0Z" fill="#0e1014"/><path d="M64 58 h16 l-10 442 h-16z" fill="url(#ep)"/>
  <path d="M800 58 H724 L734 500 H800Z" fill="#0e1014"/><path d="M720 58 h16 l10 442 h-16z" fill="url(#ep2)"/>
  <path d="M540 232 C 568 232, 578 205, 600 196" stroke="#272a30" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="M430 350 C 430 392, 480 396, 540 412" stroke="#1d1f24" stroke-width="16" fill="none" stroke-linecap="round"/>
  <path d="M235 170 C 200 170, 205 120, 213 132" stroke="#2a2c31" stroke-width="7" fill="none"/>
  <path d="M122 132 C 80 140, 90 230, 120 250" stroke="#a5232b" stroke-width="7" fill="none"/>
  <rect x="268" y="140" width="272" height="210" rx="34" fill="url(#ec)" stroke="#4c525d" stroke-width="2"/>
  ${coils}
  <text x="404" y="338" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" letter-spacing="3" fill="#7a8291">DOHC 16V</text>
  <circle cx="404" cy="190" r="21" fill="#e8b51e" stroke="#8a6a08" stroke-width="3"/>
  <path d="M394 194 h14 l4 -5 h4 M396 194 v-6 h8 v6" stroke="#3a2c05" stroke-width="2" fill="none" stroke-linecap="round"/>
  <line x1="250" y1="340" x2="262" y2="372" stroke="#c76a12" stroke-width="4"/><circle cx="247" cy="330" r="11" fill="none" stroke="#ff8a1e" stroke-width="5"/>
  <rect x="95" y="112" width="145" height="105" rx="6" fill="#1a1c21" stroke="#32353c" stroke-width="2"/>
  <rect x="108" y="158" width="119" height="48" rx="4" fill="#24272e"/>
  <text x="167" y="187" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="12" fill="#808a9a">12V 45Ah</text>
  <circle cx="122" cy="133" r="11" fill="#c3262f"/><circle cx="213" cy="133" r="11" fill="#2d3036" stroke="#5a5e66" stroke-width="2"/>
  <text x="213" y="138" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="14" fill="#cfd3da">−</text>
  ${rust}
  <rect x="100" y="250" width="115" height="70" rx="8" fill="#202329" stroke="#353940"/><line x1="100" y1="268" x2="215" y2="268" stroke="#353940"/><text x="157" y="300" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="#6c7484">FUSE</text>
  <rect x="254" y="68" width="62" height="50" rx="10" fill="url(#el)" opacity=".92"/><rect x="257" y="92" width="56" height="23" rx="8" fill="#c99a3a" opacity=".75"/><circle cx="285" cy="74" r="12" fill="#e8c21c" stroke="#7d6808" stroke-width="2"/>
  <rect x="575" y="125" width="138" height="112" rx="14" fill="#1b1e23" stroke="#33373e" stroke-width="2"/>
  ${[150,170,190,210].map(y=>`<line x1="592" y1="${y}" x2="696" y2="${y}" stroke="#272a30" stroke-width="3"/>`).join("")}
  <rect x="570" y="150" width="10" height="18" rx="2" fill="#3a3e46"/><rect x="570" y="196" width="10" height="18" rx="2" fill="#3a3e46"/>
  <rect x="592" y="282" width="96" height="94" rx="18" fill="url(#el)" opacity=".9"/><rect x="595" y="318" width="90" height="55" rx="14" fill="#e0559a" opacity=".78"/>
  <line x1="600" y1="312" x2="620" y2="312" stroke="#555" stroke-width="2"/><line x1="600" y1="356" x2="620" y2="356" stroke="#555" stroke-width="2"/>
  <circle cx="640" cy="296" r="13" fill="#1b1d22" stroke="#e8c21c" stroke-width="3"/>
  <rect x="160" y="402" width="480" height="52" rx="6" fill="#1b1d22" stroke="#30333a"/>${fins}
  <circle cx="612" cy="416" r="9" fill="#a3aab4"/>
  <rect y="462" width="800" height="38" fill="#08090b"/>
  </svg>`;
}

/* ======================= SAMPLE DATA ======================= */
const S = {
 pi:{
  mode:"circuit", chip:"Raspberry Pi 5 + AI HAT+", svg:svgPi,
  thing:{en:"Raspberry Pi with AI HAT",bm:"Raspberry Pi dengan AI HAT"},
  summary:{en:"Raspberry Pi 5 with an AI HAT+ (Hailo-8L, 13 TOPS): a credit-card sized computer that can run real-time vision AI, like spotting people and objects through a camera.",
           bm:"Raspberry Pi 5 dengan AI HAT+ (Hailo-8L, 13 TOPS): komputer sebesar kad kredit yang mampu menjalankan AI penglihatan masa nyata, seperti mengesan orang dan objek melalui kamera."},
  queries:["Raspberry Pi AI HAT+ Hailo-8L 13 TOPS specifications","AI HAT+ PCIe Gen 3 setup on Raspberry Pi 5"],
  sources:[["raspberrypi.com","AI HAT+ product documentation"],["hailo.ai","Hailo-8L AI accelerator: product brief"],["github.com","hailo-ai / hailo-rpi5-examples"],["forums.raspberrypi.com","AI HAT+ not detected: PCIe troubleshooting"]],
  parts:[
   {pt:[240,136],end:[152,92],side:"l",name:{en:"40-pin GPIO header",bm:"Pengepala GPIO 40 pin"},
    role:{en:"Connects the Pi to sensors, LEDs, motors and other add-on boards. The HAT passes the pins through so they can still be used.",bm:"Menyambungkan Pi kepada sensor, LED, motor dan papan tambahan lain. HAT ini menyalurkan pin ke atas supaya ia masih boleh digunakan."},
    specs:[["Pins","Pin","40 (2 × 20)"],["Logic level","Aras logik","3.3 V"],["Power pins","Pin kuasa","5 V, 3.3 V, GND"]],
    faults:{en:["Bent pins after pressing the HAT on at an angle","A 5 V sensor wired straight into a 3.3 V pin"],bm:["Pin bengkok kerana HAT ditekan secara senget","Sensor 5 V disambung terus ke pin 3.3 V"]},
    tip:{en:"Let students trace one pin from the header to a blinking LED before they touch any AI.",bm:"Minta pelajar menjejak satu pin dari pengepala ke LED berkelip sebelum mereka menyentuh AI."}},
   {pt:[341,256],end:[152,215],side:"l",name:{en:"Hailo-8L AI accelerator",bm:"Pemecut AI Hailo-8L"},
    role:{en:"A chip built only for neural networks. It runs object detection and pose estimation so the Pi's main processor stays free.",bm:"Cip khas untuk rangkaian neural. Ia menjalankan pengesanan objek dan anggaran postur supaya pemproses utama Pi kekal lapang."},
    specs:[["Performance","Prestasi","13 TOPS"],["Link","Sambungan","PCIe Gen 3 ×1"],["Typical use","Kegunaan biasa",{en:"Camera vision AI",bm:"AI penglihatan kamera"}]],
    faults:{en:["Not detected because PCIe is not enabled","Runs hot in a closed case with no airflow"],bm:["Tidak dikesan kerana PCIe tidak diaktifkan","Menjadi panas dalam kotak tertutup tanpa aliran udara"]},
    tip:{en:"Run the same detection demo on the Pi alone, then with the HAT. The speed difference sells itself.",bm:"Jalankan demo pengesanan yang sama pada Pi sahaja, kemudian dengan HAT. Perbezaan kelajuannya sangat jelas."}},
   {pt:[147,326],end:[104,452],side:"b",name:{en:"PCIe ribbon cable",bm:"Kabel reben PCIe"},
    role:{en:"A flat flexible cable that carries the high-speed PCIe link from the Pi to the AI chip.",bm:"Kabel rata dan lentur yang membawa sambungan PCIe berkelajuan tinggi dari Pi ke cip AI."},
    specs:[["Type","Jenis","16-pin FPC"],["Speed","Kelajuan",{en:"Up to 8 GT/s (Gen 3)",bm:"Sehingga 8 GT/s (Gen 3)"}]],
    faults:{en:["Not pushed fully into the latch","Creased from being folded too sharply"],bm:["Tidak dimasukkan sepenuhnya ke dalam selak","Berlipat tajam dan rosak"]},
    tip:{en:"Use it to explain why high-speed signals need short, careful connections.",bm:"Gunakan bahagian ini untuk menerangkan kenapa isyarat berkelajuan tinggi memerlukan sambungan yang pendek dan kemas."}},
   {pt:[233,401],end:[262,452],side:"b",name:{en:"USB-C power input",bm:"Input kuasa USB-C"},
    role:{en:"Powers the whole stack. With the AI HAT fitted, use the official 27 W supply.",bm:"Membekalkan kuasa kepada keseluruhan susunan. Dengan AI HAT dipasang, gunakan bekalan rasmi 27 W."},
    specs:[["Supply","Bekalan","5 V, 5 A (27 W)"]],
    faults:{en:["Phone charger too weak, causing random restarts","Low-voltage warning on screen"],bm:["Pengecas telefon terlalu lemah sehingga Pi but semula secara rawak","Amaran voltan rendah pada skrin"]},
    tip:{en:"A real-world lesson on volts, amps and watts.",bm:"Pelajaran dunia sebenar tentang volt, ampere dan watt."}},
   {pt:[341,401],end:[420,452],side:"b",name:{en:"Micro HDMI ports",bm:"Port Micro HDMI"},
    role:{en:"Two display outputs, so one Pi can drive two monitors.",bm:"Dua output paparan, jadi satu Pi boleh memacu dua monitor."},
    specs:[["Outputs","Output","2 × micro HDMI"],["Maximum","Maksimum",{en:"Dual 4K at 60 Hz",bm:"Dua skrin 4K pada 60 Hz"}]],
    faults:{en:["Loose micro HDMI plug","Cheap adapter gives no picture"],bm:["Palam micro HDMI longgar","Penyesuai murah tidak memaparkan gambar"]},
    tip:{en:"Show students the size difference between HDMI, mini HDMI and micro HDMI.",bm:"Tunjukkan perbezaan saiz antara HDMI, mini HDMI dan micro HDMI."}},
   {pt:[598,166],end:[652,106],side:"r",name:{en:"Gigabit Ethernet port",bm:"Port Ethernet Gigabit"},
    role:{en:"Wired network connection. More reliable than Wi-Fi for streaming camera video in a workshop.",bm:"Sambungan rangkaian berwayar. Lebih stabil daripada Wi-Fi untuk menstrim video kamera di bengkel."},
    specs:[["Speed","Kelajuan","1 Gbps"],["Connector","Penyambung","RJ45"]],
    faults:{en:["Loose cable, link lights off","Broken clip on the RJ45 plug"],bm:["Kabel longgar, lampu pautan padam","Klip palam RJ45 patah"]},
    tip:{en:"A good link to your networking module, such as Cat6 crimping.",bm:"Sesuai dikaitkan dengan modul rangkaian, contohnya krimp kabel Cat6."}},
   {pt:[596,256],end:[652,256],side:"r",name:{en:"USB 3.0 ports",bm:"Port USB 3.0"},
    role:{en:"The blue ports are for fast devices like a USB camera or an SSD.",bm:"Port biru untuk peranti laju seperti kamera USB atau SSD."},
    specs:[["Ports","Port","2 × USB 3.0, 2 × USB 2.0"],["Speed","Kelajuan","5 Gbps"]],
    faults:{en:["Camera plugged into a slower USB 2.0 port","Power-hungry drive without enough supply"],bm:["Kamera dipasang pada port USB 2.0 yang lebih perlahan","Pemacu yang memerlukan kuasa tinggi tanpa bekalan mencukupi"]},
    tip:{en:"Ask the class why the fast ports are blue.",bm:"Tanya kelas kenapa port yang laju berwarna biru."}}
  ],
  learn:{
   lv:[{en:"Think of the Raspberry Pi as a small computer, and the AI HAT as a helper brain that is very good at one job: recognising things in pictures. The camera sees, the HAT recognises, and the Pi decides what to do next.",bm:"Bayangkan Raspberry Pi sebagai komputer kecil, dan AI HAT sebagai otak pembantu yang sangat mahir dalam satu tugas: mengenal pasti objek dalam gambar. Kamera melihat, HAT mengenal pasti, dan Pi membuat keputusan seterusnya."},
       {en:"The Pi 5 sends camera frames over a PCIe Gen 3 link to the Hailo-8L chip. The chip runs a trained neural network, for example YOLO, and sends back boxes and labels. Because the AI runs on dedicated hardware, the Pi's CPU stays free for your own program.",bm:"Pi 5 menghantar bingkai kamera melalui sambungan PCIe Gen 3 ke cip Hailo-8L. Cip ini menjalankan rangkaian neural yang telah dilatih, contohnya YOLO, lalu menghantar semula kotak dan label. Oleh sebab AI berjalan pada perkakasan khas, CPU Pi kekal bebas untuk program anda sendiri."},
       {en:"The Hailo-8L delivers 13 TOPS with a dataflow architecture. Models are compiled to HEF files with the Hailo Dataflow Compiler, then run through HailoRT inside rpicam-apps or GStreamer pipelines. The bottleneck usually moves to the camera pipeline and post-processing, not the accelerator.",bm:"Hailo-8L memberikan 13 TOPS menggunakan seni bina aliran data. Model dikompil menjadi fail HEF dengan Hailo Dataflow Compiler, kemudian dijalankan melalui HailoRT dalam saluran rpicam-apps atau GStreamer. Kesesakan biasanya berpindah ke saluran kamera dan pemprosesan akhir, bukan pada pemecut."}],
   keys:{en:["Edge AI: no internet needed","PCIe is a fast data highway","TOPS = trillions of operations per second"],bm:["AI di peranti: tidak perlu internet","PCIe ialah lebuh raya data yang pantas","TOPS = trilion operasi sesaat"]}
  },
  diag:{
   q1:{en:"What problem are you seeing?",bm:"Apakah masalah yang anda lihat?"},
   o1:{en:["AI HAT not detected","Pi keeps restarting","Detection is very slow"],bm:["AI HAT tidak dikesan","Pi asyik but semula","Pengesanan sangat perlahan"]},
   q2:{en:"Has it worked on this Pi before?",bm:"Pernahkah ia berfungsi pada Pi ini sebelum ini?"},
   o2:{en:["Yes, then it stopped","No, first time setup","Not sure"],bm:["Ya, kemudian berhenti","Tidak, pemasangan kali pertama","Tidak pasti"]},
   res:[
    {c:[[{en:"PCIe ribbon not seated in the latch",bm:"Kabel reben PCIe tidak dipasang kemas pada selak"},62],[{en:"PCIe not enabled in config.txt",bm:"PCIe tidak diaktifkan dalam config.txt"},28],[{en:"Outdated firmware",bm:"Perisian tegar lama"},10]],
     check:{en:"Run lspci in the terminal. If no Hailo device shows, reseat the ribbon cable first.",bm:"Jalankan lspci di terminal. Jika tiada peranti Hailo dipaparkan, pasang semula kabel reben dahulu."}},
    {c:[[{en:"Power supply too weak",bm:"Bekalan kuasa terlalu lemah"},71],[{en:"Overheating under load",bm:"Terlalu panas ketika beban tinggi"},19],[{en:"Corrupted SD card",bm:"Kad SD rosak"},10]],
     check:{en:"Look for the low-voltage warning, then try the official 27 W supply.",bm:"Cari amaran voltan rendah, kemudian cuba bekalan kuasa rasmi 27 W."}},
    {c:[[{en:"Model running on the CPU, not the HAT",bm:"Model berjalan pada CPU, bukan pada HAT"},58],[{en:"PCIe running at Gen 2 speed",bm:"PCIe berjalan pada kelajuan Gen 2"},30],[{en:"Camera resolution set too high",bm:"Resolusi kamera ditetapkan terlalu tinggi"},12]],
     check:{en:"Confirm the Hailo device is in use and set PCIe to Gen 3.",bm:"Pastikan peranti Hailo digunakan dan tetapkan PCIe kepada Gen 3."}}
   ]
  },
  repair:{title:{en:"Reseat the PCIe ribbon and enable Gen 3",bm:"Pasang semula kabel reben PCIe dan aktifkan Gen 3"},time:15,level:{en:"Easy",bm:"Mudah"},
   tools:{en:["Plastic spudger","Anti-static wrist strap","Keyboard and monitor"],bm:["Spudger plastik","Tali pergelangan anti-statik","Papan kekunci dan monitor"]},
   safety:{en:"Shut down and unplug the USB-C power before you touch the ribbon cable.",bm:"Matikan dan cabut kuasa USB-C sebelum menyentuh kabel reben."},
   steps:{en:["Shut down the Pi and unplug the power.","Gently lift the latch on the Pi's PCIe connector.","Push the ribbon in fully and straight, then close the latch.","Check the latch on the HAT end the same way.","Add <code>dtparam=pciex1_gen=3</code> to <code>/boot/firmware/config.txt</code>.","Reboot and run <code>lspci</code> to confirm the Hailo device is there."],
          bm:["Matikan Pi dan cabut kuasa.","Angkat selak pada penyambung PCIe Pi dengan perlahan.","Tolak reben masuk sepenuhnya dan lurus, kemudian tutup selak.","Semak selak di hujung HAT dengan cara yang sama.","Tambah <code>dtparam=pciex1_gen=3</code> dalam <code>/boot/firmware/config.txt</code>.","But semula dan jalankan <code>lspci</code> untuk memastikan peranti Hailo dikesan."]}},
  lesson:{title:{en:"Edge AI with Raspberry Pi: build a smart camera",bm:"AI di Peranti dengan Raspberry Pi: bina kamera pintar"},
   meta:{en:"Level 3 · 2 hours · 20 trainees",bm:"Tahap 3 · 2 jam · 20 pelatih"},
   obj:{en:["Name the main parts of a Raspberry Pi 5 with AI HAT+","Explain how a camera image becomes a detection result","Run a ready-made object detection demo"],bm:["Menamakan bahagian utama Raspberry Pi 5 dengan AI HAT+","Menerangkan bagaimana imej kamera menjadi hasil pengesanan","Menjalankan demo pengesanan objek yang sedia ada"]},
   flow:[[10,{en:"Hook: live demo that detects people in the room",bm:"Pencetus minat: demo langsung mengesan orang di dalam kelas"}],[25,{en:"Parts walkthrough with a Cikgu Claude scan",bm:"Penerangan bahagian menggunakan imbasan Cikgu Claude"}],[60,{en:"Hands-on: fit the HAT and run the demo in pairs",bm:"Amali: pasang HAT dan jalankan demo secara berpasangan"}],[25,{en:"Quiz and reflection",bm:"Kuiz dan refleksi"}]],
   quiz:[{q:{en:"What does the Hailo-8L chip do?",bm:"Apakah fungsi cip Hailo-8L?"},o:{en:["Stores files","Runs AI models fast","Supplies power"],bm:["Menyimpan fail","Menjalankan model AI dengan pantas","Membekalkan kuasa"]},a:1},
         {q:{en:"Which link connects the AI HAT+ to the Pi 5?",bm:"Sambungan manakah yang menghubungkan AI HAT+ kepada Pi 5?"},o:{en:["USB 2.0","HDMI","PCIe"],bm:["USB 2.0","HDMI","PCIe"]},a:2},
         {q:{en:"What does 13 TOPS measure?",bm:"Apakah yang diukur oleh 13 TOPS?"},o:{en:["Operations per second","Screen brightness","Storage size"],bm:["Operasi sesaat","Kecerahan skrin","Saiz storan"]},a:0}]},
  tanya:{q:{en:"Why does the AI HAT use PCIe? Can't it just use USB?",bm:"Cikgu, kenapa AI HAT ni guna PCIe? Tak boleh ke guna USB je?"},
   a:{en:"Good question! PCIe connects almost directly to the processor, so camera frames reach the AI chip with very little delay. USB adds extra steps and shares its bandwidth with other devices. For real-time detection, every millisecond counts.",bm:"Soalan yang bagus! PCIe disambung hampir terus ke pemproses, jadi bingkai kamera sampai ke cip AI dengan kelewatan yang sangat rendah. USB menambah langkah tambahan dan berkongsi lebar jalur dengan peranti lain. Untuk pengesanan masa nyata, setiap milisaat amat penting."}}
 },
 gpu:{
  mode:"circuit", chip:"NVIDIA Quadro GV100", svg:svgGpu,
  thing:{en:"Quadro GV100 graphics card",bm:"kad grafik Quadro GV100"},
  summary:{en:"NVIDIA Quadro GV100: a workstation graphics card with 32 GB of HBM2 memory and Tensor Cores, built for AI training, simulation and 3D design.",bm:"NVIDIA Quadro GV100: kad grafik stesen kerja dengan memori HBM2 32 GB dan Tensor Core, dibina untuk latihan AI, simulasi dan reka bentuk 3D."},
  queries:["NVIDIA Quadro GV100 specifications","Quadro GV100 NVLink pairing two cards"],
  sources:[["nvidia.com","Quadro GV100 data sheet"],["techpowerup.com","NVIDIA Quadro GV100 GPU database"],["docs.nvidia.com","NVLink bridge installation guide"],["forums.developer.nvidia.com","GV100 temperatures under full load"]],
  parts:[
   {pt:[106,240],end:[118,92],side:"t",name:{en:"DisplayPort outputs",bm:"Output DisplayPort"},
    role:{en:"Four DisplayPort 1.4 outputs for several high-resolution monitors at once.",bm:"Empat output DisplayPort 1.4 untuk beberapa monitor beresolusi tinggi serentak."},
    specs:[["Outputs","Output","4 × DisplayPort 1.4"],["Maximum","Maksimum",{en:"Four 5K monitors",bm:"Empat monitor 5K"}]],
    faults:{en:["Cheap passive adapter to HDMI gives no 4K","Loose cable makes the screen flicker"],bm:["Penyesuai pasif murah ke HDMI tidak menyokong 4K","Kabel longgar menyebabkan skrin berkelip"]},
    tip:{en:"Compare DisplayPort and HDMI connectors side by side.",bm:"Bandingkan penyambung DisplayPort dan HDMI secara bersebelahan."}},
   {pt:[340,142],end:[330,92],side:"t",name:{en:"NVLink connectors",bm:"Penyambung NVLink"},
    role:{en:"Link two GV100 cards so they share memory and work like one big GPU.",bm:"Menghubungkan dua kad GV100 supaya berkongsi memori dan berfungsi seperti satu GPU besar."},
    specs:[["Bandwidth","Lebar jalur","200 GB/s"],["Combined memory","Memori gabungan","64 GB"]],
    faults:{en:["Bridge fitted on only one connector","Bridge not pressed down evenly"],bm:["Jambatan dipasang pada satu penyambung sahaja","Jambatan tidak ditekan sama rata"]},
    tip:{en:"Explain why big AI models need many GPUs talking to each other quickly.",bm:"Terangkan kenapa model AI yang besar memerlukan banyak GPU yang berhubung dengan pantas."}},
   {pt:[626,137],end:[620,92],side:"t",name:{en:"Auxiliary power connector",bm:"Penyambung kuasa tambahan"},
    role:{en:"Extra power straight from the power supply. The PCIe slot alone is not enough for this card.",bm:"Kuasa tambahan terus dari bekalan kuasa. Slot PCIe sahaja tidak mencukupi untuk kad ini."},
    specs:[["Board power","Kuasa kad","250 W"],["From the slot","Dari slot",{en:"Up to 75 W",bm:"Sehingga 75 W"}]],
    faults:{en:["Plug not clicked in fully","Power supply too small for the whole PC"],bm:["Palam tidak dimasukkan sehingga berbunyi klik","Bekalan kuasa terlalu kecil untuk keseluruhan PC"]},
    tip:{en:"Work out the watt budget for the whole PC with your students.",bm:"Kira bajet watt untuk keseluruhan PC bersama pelajar."}},
   {pt:[330,240],end:[196,452],side:"b",name:{en:"GV100 GPU with 32 GB HBM2",bm:"GPU GV100 dengan HBM2 32 GB"},
    role:{en:"The Volta chip, with 5,120 CUDA cores and 640 Tensor Cores. Its memory sits right beside the chip for very high bandwidth.",bm:"Cip Volta dengan 5,120 teras CUDA dan 640 Tensor Core. Memorinya terletak betul-betul di sebelah cip untuk lebar jalur yang sangat tinggi."},
    specs:[["CUDA cores","Teras CUDA","5,120"],["Tensor Cores","Tensor Core","640"],["Memory","Memori","32 GB HBM2"]],
    faults:{en:["Dried thermal paste leads to throttling","Driver does not match the CUDA version"],bm:["Pes terma kering menyebabkan prestasi menurun","Pemacu tidak sepadan dengan versi CUDA"]},
    tip:{en:"Tensor Cores are why this card trains AI so fast. Compare it with a gaming card.",bm:"Tensor Core ialah sebab kad ini melatih AI dengan begitu pantas. Bandingkan dengan kad permainan."}},
   {pt:[400,371],end:[420,452],side:"b",name:{en:"PCIe x16 connector",bm:"Penyambung PCIe x16"},
    role:{en:"The gold fingers that plug into the motherboard. They carry data and up to 75 W of power.",bm:"Jari emas yang dipasang pada papan induk. Ia membawa data dan kuasa sehingga 75 W."},
    specs:[["Interface","Antara muka","PCIe 3.0 ×16"],["Bandwidth","Lebar jalur",{en:"About 16 GB/s each way",bm:"Kira-kira 16 GB/s setiap arah"}]],
    faults:{en:["Card not fully seated or locked","Dirty contacts"],bm:["Kad tidak dipasang sepenuhnya atau tidak dikunci","Sesentuh kotor"]},
    tip:{en:"Clean gold fingers with isopropyl alcohol, never with sandpaper.",bm:"Bersihkan jari emas dengan alkohol isopropil, jangan sekali-kali guna kertas pasir."}},
   {pt:[596,238],end:[640,452],side:"b",name:{en:"Blower fan",bm:"Kipas peniup"},
    role:{en:"Pulls air in and pushes hot air out through the rear bracket. Ideal for packed workstations.",bm:"Menarik udara masuk dan meniup udara panas keluar melalui pendakap belakang. Sesuai untuk stesen kerja yang padat."},
    specs:[["Type","Jenis",{en:"Radial blower",bm:"Peniup jejari"}],["Exhaust","Ekzos",{en:"Out of the rear bracket",bm:"Keluar melalui pendakap belakang"}]],
    faults:{en:["Dust build-up: loud fan and high temperature","Worn bearing makes a grinding noise"],bm:["Habuk terkumpul: kipas bising dan suhu tinggi","Galas haus menghasilkan bunyi mengisar"]},
    tip:{en:"Let students feel the exhaust air during a stress test.",bm:"Biar pelajar merasa udara ekzos semasa ujian tekanan."}}
  ],
  learn:{
   lv:[{en:"A graphics card is a computer inside your computer, with thousands of small cores that work at the same time. That is why it is so good at AI, which is mostly lots of simple maths done in parallel.",bm:"Kad grafik ialah komputer di dalam komputer anda, dengan beribu-ribu teras kecil yang bekerja serentak. Sebab itulah ia sangat hebat untuk AI, yang kebanyakannya ialah banyak pengiraan mudah yang dibuat serentak."},
       {en:"The GV100 has 5,120 CUDA cores for general parallel work and 640 Tensor Cores that multiply matrices, the core operation of neural networks. Its 32 GB of HBM2 memory feeds them at very high speed, so large models fit on one card.",bm:"GV100 mempunyai 5,120 teras CUDA untuk kerja selari umum dan 640 Tensor Core yang mendarab matriks, iaitu operasi utama rangkaian neural. Memori HBM2 32 GB membekalkan data dengan sangat pantas, jadi model besar muat dalam satu kad."},
       {en:"Volta introduced Tensor Cores that do 4×4 mixed-precision matrix multiply-accumulate. The GV100 reaches about 118 TFLOPS of Tensor performance and 870 GB/s of memory bandwidth. Two cards joined by NVLink can share memory, which matters once a model is bigger than 32 GB.",bm:"Seni bina Volta memperkenalkan Tensor Core yang melakukan darab-tambah matriks 4×4 dengan ketepatan campuran. GV100 mencapai kira-kira 118 TFLOPS prestasi Tensor dan lebar jalur memori 870 GB/s. Dua kad yang dihubungkan dengan NVLink boleh berkongsi memori, yang penting apabila model melebihi 32 GB."}],
   keys:{en:["Parallel means many jobs at once","Tensor Cores are AI maths engines","Memory size limits model size"],bm:["Selari bermaksud banyak kerja serentak","Tensor Core ialah enjin matematik AI","Saiz memori menghadkan saiz model"]}
  },
  diag:{
   q1:{en:"What problem are you seeing?",bm:"Apakah masalah yang anda lihat?"},
   o1:{en:["Card not detected","Overheating or loud fan","Strange patterns on screen"],bm:["Kad tidak dikesan","Terlalu panas atau kipas bising","Corak pelik pada skrin"]},
   q2:{en:"Did anything change recently?",bm:"Adakah apa-apa perubahan baru-baru ini?"},
   o2:{en:["New driver or update","Moved or opened the PC","Nothing changed"],bm:["Pemacu baharu atau kemas kini","PC dialihkan atau dibuka","Tiada perubahan"]},
   res:[
    {c:[[{en:"Card not fully seated",bm:"Kad tidak dipasang sepenuhnya"},50],[{en:"Power connector loose",bm:"Penyambung kuasa longgar"},35],[{en:"Wrong BIOS slot setting",bm:"Tetapan slot BIOS salah"},15]],
     check:{en:"Reseat the card, click the power plug in firmly, then check with nvidia-smi.",bm:"Pasang semula kad, tekan palam kuasa sehingga kemas, kemudian semak dengan nvidia-smi."}},
    {c:[[{en:"Dust inside the blower",bm:"Habuk di dalam kipas peniup"},60],[{en:"Dried thermal paste",bm:"Pes terma kering"},30],[{en:"Poor airflow in the case",bm:"Aliran udara lemah dalam kotak PC"},10]],
     check:{en:"Watch the temperature in nvidia-smi while you clear the fan with short bursts of compressed air.",bm:"Pantau suhu dalam nvidia-smi sambil membersihkan kipas dengan semburan udara termampat."}},
    {c:[[{en:"Driver problem",bm:"Masalah pemacu"},45],[{en:"Memory overheating",bm:"Memori terlalu panas"},35],[{en:"Faulty display cable",bm:"Kabel paparan rosak"},20]],
     check:{en:"Do a clean driver install, then try a different DisplayPort cable.",bm:"Pasang semula pemacu secara bersih, kemudian cuba kabel DisplayPort yang lain."}}
   ]
  },
  repair:{title:{en:"Clean the blower fan and replace the thermal paste",bm:"Bersihkan kipas peniup dan gantikan pes terma"},time:60,level:{en:"Medium",bm:"Sederhana"},
   tools:{en:["Phillips screwdriver set","Compressed air","99% isopropyl alcohol","Thermal paste","Anti-static wrist strap"],bm:["Set pemutar skru Phillips","Udara termampat","Alkohol isopropil 99%","Pes terma","Tali pergelangan anti-statik"]},
   safety:{en:"Shut down, unplug the PC and ground yourself. Opening the cooler may void the warranty.",bm:"Matikan dan cabut palam PC, dan bumikan diri anda. Membuka penyejuk mungkin membatalkan waranti."},
   steps:{en:["Remove the card and lay it on an anti-static mat.","Blow dust out of the fan and fins with short bursts of air.","Remove the shroud screws and lift the cooler off carefully.","Clean the old paste off the chip and cooler with isopropyl alcohol.","Apply a thin, even layer of new paste and refit the cooler.","Refit the card and run a stress test while watching <code>nvidia-smi</code>."],
          bm:["Keluarkan kad dan letakkan di atas tikar anti-statik.","Tiup habuk dari kipas dan sirip dengan semburan udara pendek.","Buka skru pelindung dan angkat penyejuk dengan berhati-hati.","Bersihkan pes lama pada cip dan penyejuk dengan alkohol isopropil.","Sapukan lapisan nipis pes baharu dengan rata dan pasang semula penyejuk.","Pasang semula kad dan jalankan ujian tekanan sambil memantau <code>nvidia-smi</code>."]}},
  lesson:{title:{en:"Inside an AI workstation: the GPU",bm:"Di dalam stesen kerja AI: GPU"},
   meta:{en:"Level 4 · 2 hours · 20 trainees",bm:"Tahap 4 · 2 jam · 20 pelatih"},
   obj:{en:["Explain why GPUs are used for AI","Identify the main parts of a workstation graphics card","Install a GPU safely and check it with nvidia-smi"],bm:["Menerangkan kenapa GPU digunakan untuk AI","Mengenal pasti bahagian utama kad grafik stesen kerja","Memasang GPU dengan selamat dan menyemaknya dengan nvidia-smi"]},
   flow:[[10,{en:"Hook: CPU versus GPU speed race",bm:"Pencetus minat: perlumbaan kelajuan CPU lawan GPU"}],[25,{en:"Parts walkthrough with a Cikgu Claude scan",bm:"Penerangan bahagian menggunakan imbasan Cikgu Claude"}],[60,{en:"Hands-on: install, power up, driver and nvidia-smi check",bm:"Amali: pemasangan, kuasa, pemacu dan semakan nvidia-smi"}],[25,{en:"Quiz and reflection",bm:"Kuiz dan refleksi"}]],
   quiz:[{q:{en:"Why are GPUs good for AI?",bm:"Kenapa GPU sesuai untuk AI?"},o:{en:["They have a bigger fan","They do many calculations at once","They use less electricity"],bm:["Kipasnya lebih besar","Ia membuat banyak pengiraan serentak","Ia menggunakan kurang elektrik"]},a:1},
         {q:{en:"What do Tensor Cores speed up?",bm:"Apakah yang dipercepatkan oleh Tensor Core?"},o:{en:["Matrix maths for neural networks","Wi-Fi speed","Hard disk access"],bm:["Matematik matriks untuk rangkaian neural","Kelajuan Wi-Fi","Capaian cakera keras"]},a:0},
         {q:{en:"How much power can the PCIe slot supply?",bm:"Berapakah kuasa yang boleh dibekalkan oleh slot PCIe?"},o:{en:["250 W","500 W","75 W"],bm:["250 W","500 W","75 W"]},a:2}]},
  tanya:{q:{en:"If I want to train my own AI model, is one GV100 enough?",bm:"Cikgu, kalau saya nak train model AI sendiri, cukup ke satu GV100 ni?"},
   a:{en:"For classroom projects, yes. 32 GB of memory comfortably fits image models like YOLO or ResNet, and fine-tuning small language models. For very large models you can join two cards with NVLink for 64 GB, or rent cloud GPUs for a few hours.",bm:"Untuk projek kelas, ya. Memori 32 GB cukup selesa untuk model imej seperti YOLO atau ResNet, dan penalaan halus model bahasa yang kecil. Untuk model yang sangat besar, anda boleh hubungkan dua kad dengan NVLink untuk 64 GB, atau sewa GPU awan selama beberapa jam."}}
 },
 engine:{
  mode:"car", chip:{en:"Engine bay (petrol car)",bm:"Ruang enjin (kereta petrol)"}, svg:svgEngine,
  thing:{en:"engine bay",bm:"ruang enjin"},
  summary:{en:"Engine bay of a front-wheel-drive petrol car with a 4-cylinder engine. Fluid levels look normal, but the battery's positive terminal shows white corrosion.",bm:"Ruang enjin kereta petrol pacuan roda hadapan dengan enjin 4 silinder. Paras cecair kelihatan normal, tetapi terminal positif bateri menunjukkan karat putih."},
  queries:["white corrosion on car battery terminal causes","4-cylinder petrol engine bay layout basics"],
  sources:[["batteryuniversity.com","Battery terminal corrosion: causes and cleaning"],["howacarworks.com","Engine cooling system explained"],["en.wikipedia.org","Brake fluid: DOT 3 and DOT 4"],["youtube.com","Engine bay walkthrough for beginners"]],
  parts:[
   {pt:[122,133],end:[150,80],side:"t",name:{en:"12 V battery",bm:"Bateri 12 V"},
    role:{en:"Starts the engine and powers the electronics when the engine is off.",bm:"Menghidupkan enjin dan membekalkan kuasa kepada elektronik ketika enjin dimatikan."},
    specs:[["At rest","Ketika rehat","12.6 V"],["While charging","Ketika mengecas","13.8 to 14.4 V"]],
    faults:{en:["White corrosion on the positive terminal (seen in this photo)","Battery weakens after 2 to 3 years in hot weather"],bm:["Karat putih pada terminal positif (kelihatan dalam gambar ini)","Bateri menjadi lemah selepas 2 hingga 3 tahun dalam cuaca panas"]},
    tip:{en:"Have students measure the voltage with the engine off, then with it running.",bm:"Minta pelajar mengukur voltan ketika enjin mati, kemudian ketika enjin hidup."}},
   {pt:[285,74],end:[336,98],side:"r",name:{en:"Brake fluid reservoir",bm:"Takungan minyak brek"},
    role:{en:"Feeds hydraulic fluid to the brakes.",bm:"Membekalkan cecair hidraulik kepada sistem brek."},
    specs:[["Type","Jenis","DOT 3 / DOT 4"],["Change","Tukar",{en:"About every 2 years",bm:"Kira-kira setiap 2 tahun"}]],
    faults:{en:["Low level can mean worn pads or a leak","Dark fluid has absorbed water"],bm:["Paras rendah mungkin bermaksud pad haus atau kebocoran","Cecair gelap telah menyerap air"]},
    tip:{en:"Never let it touch paintwork. Show a stained panel if you have one.",bm:"Jangan biarkan ia terkena cat kereta. Tunjukkan panel yang bertompok jika ada."}},
   {pt:[404,190],end:[520,70],side:"t",name:{en:"Engine oil filler cap",bm:"Penutup pengisian minyak enjin"},
    role:{en:"Where engine oil is topped up.",bm:"Tempat menambah minyak enjin."},
    specs:[["Oil grade","Gred minyak",{en:"See owner's manual",bm:"Rujuk manual pemilik"}]],
    faults:{en:["Milky residue under the cap","Cap left loose after a service"],bm:["Sisa seperti susu di bawah penutup","Penutup tidak diketatkan selepas servis"]},
    tip:{en:"Milky residue is a great talking point about head gaskets.",bm:"Sisa seperti susu ialah topik yang baik untuk membincangkan gasket kepala silinder."}},
   {pt:[644,180],end:[662,80],side:"t",name:{en:"Air filter box",bm:"Kotak penapis udara"},
    role:{en:"Cleans the air before it enters the engine.",bm:"Membersihkan udara sebelum masuk ke enjin."},
    specs:[["Check","Semak",{en:"At every service",bm:"Setiap kali servis"}]],
    faults:{en:["Clogged filter raises fuel use","Loose clip lets dusty air in"],bm:["Penapis tersumbat meningkatkan penggunaan minyak","Klip longgar membenarkan udara berhabuk masuk"]},
    tip:{en:"Hold a dirty filter up to the light next to a new one.",bm:"Angkat penapis kotor ke arah cahaya di sebelah penapis baharu."}},
   {pt:[247,330],end:[120,462],side:"b",name:{en:"Oil dipstick",bm:"Batang celup minyak"},
    role:{en:"Checks the engine oil level.",bm:"Menyemak paras minyak enjin."},
    specs:[["How","Cara",{en:"Engine off, level ground, wait 5 min",bm:"Enjin mati, tanah rata, tunggu 5 minit"}]],
    faults:{en:["Reading taken right after the engine stops","Level above the MAX mark"],bm:["Bacaan diambil sejurus selepas enjin dimatikan","Paras melebihi tanda MAX"]},
    tip:{en:"Let every student pull, wipe and read the dipstick once.",bm:"Biar setiap pelajar menarik, mengelap dan membaca batang celup sekali."}},
   {pt:[400,428],end:[350,462],side:"b",name:{en:"Radiator",bm:"Radiator"},
    role:{en:"Releases engine heat into the air.",bm:"Melepaskan haba enjin ke udara."},
    specs:[["Fan","Kipas",{en:"Electric, switches on when hot",bm:"Elektrik, hidup apabila panas"}]],
    faults:{en:["Fins blocked by dirt and insects","Leaking hose clamp"],bm:["Sirip tersumbat oleh kotoran dan serangga","Pengapit hos bocor"]},
    tip:{en:"Never open the radiator cap when the engine is hot.",bm:"Jangan sekali-kali membuka penutup radiator ketika enjin panas."}},
   {pt:[640,345],end:[620,462],side:"b",name:{en:"Coolant reservoir",bm:"Tangki takungan penyejuk"},
    role:{en:"Holds extra coolant as the engine heats up and cools down.",bm:"Menyimpan lebihan cecair penyejuk semasa enjin panas dan sejuk."},
    specs:[["Correct level","Paras betul",{en:"Between MIN and MAX, engine cold",bm:"Antara MIN dan MAX, enjin sejuk"}]],
    faults:{en:["Level keeps dropping: leak or head gasket","Wrong coolant mixed in"],bm:["Paras asyik menurun: kebocoran atau gasket kepala silinder","Bahan penyejuk yang salah dicampur"]},
    tip:{en:"Show why coolant is not just water: boiling point and rust protection.",bm:"Tunjukkan kenapa bahan penyejuk bukan sekadar air: takat didih dan perlindungan karat."}}
  ],
  learn:{
   lv:[{en:"The engine burns petrol and air to push its pistons and turn the wheels. The battery starts it, the radiator keeps it cool, and the fluids keep everything moving smoothly and safely.",bm:"Enjin membakar petrol dan udara untuk menolak omboh dan memutarkan roda. Bateri menghidupkannya, radiator menyejukkannya, dan cecair memastikan semuanya bergerak lancar dan selamat."},
       {en:"Air passes through the filter box into the intake, mixes with fuel and is ignited by the coil packs on each cylinder. Coolant flows through the engine to the radiator, and the reservoir tops it up. The brake fluid reservoir feeds the master cylinder that pushes your brake pads.",bm:"Udara melalui kotak penapis ke salur masuk, bercampur dengan bahan api dan dinyalakan oleh gegelung pencucuh pada setiap silinder. Cecair penyejuk mengalir melalui enjin ke radiator, dan tangki takungan menambahnya. Takungan minyak brek membekalkan silinder utama yang menolak pad brek."},
       {en:"White corrosion on the positive terminal is usually lead sulphate from acid vapour. It adds resistance, so cranking voltage drops under load. A healthy battery should stay above about 9.6 V while cranking, and the alternator should charge at 13.8 to 14.4 V.",bm:"Karat putih pada terminal positif biasanya ialah plumbum sulfat daripada wap asid. Ia menambah rintangan, jadi voltan ketika menghidupkan enjin menurun. Bateri yang sihat sepatutnya kekal melebihi kira-kira 9.6 V ketika menghidupkan enjin, dan alternator sepatutnya mengecas pada 13.8 hingga 14.4 V."}],
   keys:{en:["Check fluids with the engine cold","Remove the negative terminal first","Red warning light: stop safely"],bm:["Semak cecair ketika enjin sejuk","Tanggalkan terminal negatif dahulu","Lampu amaran merah: berhenti dengan selamat"]}
  },
  diag:{
   q1:{en:"What problem are you seeing?",bm:"Apakah masalah yang anda lihat?"},
   o1:{en:["Car won't start","Engine overheating","Warning light on"],bm:["Kereta tidak boleh dihidupkan","Enjin terlalu panas","Lampu amaran menyala"]},
   q2:{en:"When did it start?",bm:"Bilakah ia mula berlaku?"},
   o2:{en:["This morning","After a long trip","It has been getting worse"],bm:["Pagi tadi","Selepas perjalanan jauh","Semakin teruk dari hari ke hari"]},
   res:[
    {c:[[{en:"Corroded battery terminals",bm:"Terminal bateri berkarat"},55],[{en:"Weak battery",bm:"Bateri lemah"},30],[{en:"Faulty starter motor",bm:"Motor penghidup rosak"},15]],
     check:{en:"Measure the battery voltage. Below 12.2 V, charge or replace it. Clean the white corrosion first.",bm:"Ukur voltan bateri. Jika di bawah 12.2 V, cas atau gantikan. Bersihkan karat putih dahulu."}},
    {c:[[{en:"Low coolant",bm:"Cecair penyejuk rendah"},48],[{en:"Radiator fan not switching on",bm:"Kipas radiator tidak hidup"},32],[{en:"Faulty thermostat",bm:"Termostat rosak"},20]],
     check:{en:"With the engine cold, check the coolant level and look for wet patches under the car.",bm:"Ketika enjin sejuk, semak paras cecair penyejuk dan cari kesan basah di bawah kereta."}},
    {c:[[{en:"Battery or charging system",bm:"Bateri atau sistem pengecasan"},40],[{en:"Low oil pressure",bm:"Tekanan minyak rendah"},35],[{en:"Loose fuel cap or a sensor",bm:"Penutup tangki minyak longgar atau sensor"},25]],
     check:{en:"Note the light's colour and symbol. Red means stop safely now. Amber means get it checked soon.",bm:"Perhatikan warna dan simbol lampu. Merah bermaksud berhenti dengan selamat sekarang. Kuning bermaksud perlu diperiksa segera."}}
   ]
  },
  repair:{title:{en:"Clean corroded battery terminals",bm:"Bersihkan terminal bateri yang berkarat"},time:20,level:{en:"Easy",bm:"Mudah"},
   tools:{en:["10 mm spanner","Wire brush","Baking soda and water","Petroleum jelly","Gloves and safety glasses"],bm:["Spana 10 mm","Berus dawai","Soda penaik dan air","Jeli petroleum","Sarung tangan dan cermin mata keselamatan"]},
   safety:{en:"Remove the negative (−) terminal first and refit it last. Battery acid burns skin and eyes.",bm:"Tanggalkan terminal negatif (−) dahulu dan pasang semula paling akhir. Asid bateri boleh melecurkan kulit dan mata."},
   steps:{en:["Switch off the engine and remove the key.","Loosen and remove the negative (−) clamp, then the positive (+).","Scrub the terminals with baking soda solution until clean.","Rinse with a little water and dry with a cloth.","Refit the positive (+) first, then the negative (−). Tighten firmly.","Apply a thin layer of petroleum jelly to slow new corrosion."],
          bm:["Matikan enjin dan cabut kunci.","Longgarkan dan tanggalkan pengapit negatif (−), kemudian positif (+).","Gosok terminal dengan larutan soda penaik sehingga bersih.","Bilas dengan sedikit air dan keringkan dengan kain.","Pasang semula positif (+) dahulu, kemudian negatif (−). Ketatkan dengan kemas.","Sapukan lapisan nipis jeli petroleum untuk melambatkan karat baharu."]}},
  lesson:{title:{en:"Engine bay check before a long trip",bm:"Pemeriksaan ruang enjin sebelum balik kampung"},
   meta:{en:"Level 2 · 2 hours · 20 trainees",bm:"Tahap 2 · 2 jam · 20 pelatih"},
   obj:{en:["Locate 7 key parts in the engine bay","Check oil, coolant and brake fluid levels safely","Clean battery terminals correctly"],bm:["Mengenal pasti 7 bahagian utama dalam ruang enjin","Menyemak paras minyak, cecair penyejuk dan minyak brek dengan selamat","Membersihkan terminal bateri dengan betul"]},
   flow:[[10,{en:"Hook: scan a real car with Cikgu Claude",bm:"Pencetus minat: imbas kereta sebenar dengan Cikgu Claude"}],[20,{en:"Parts and safety briefing",bm:"Taklimat bahagian dan keselamatan"}],[70,{en:"Hands-on: fluid and battery check in pairs",bm:"Amali: semakan cecair dan bateri secara berpasangan"}],[20,{en:"Quiz and checklist sign-off",bm:"Kuiz dan pengesahan senarai semak"}]],
   quiz:[{q:{en:"Which battery terminal do you remove first?",bm:"Terminal bateri manakah yang ditanggalkan dahulu?"},o:{en:["Positive (+)","Negative (−)","Either one"],bm:["Positif (+)","Negatif (−)","Mana-mana satu"]},a:1},
         {q:{en:"When should you check the coolant level?",bm:"Bilakah anda patut menyemak paras cecair penyejuk?"},o:{en:["Engine cold","Engine hot","While driving"],bm:["Enjin sejuk","Enjin panas","Semasa memandu"]},a:0},
         {q:{en:"What does white powder on a battery terminal mean?",bm:"Apakah maksud serbuk putih pada terminal bateri?"},o:{en:["Too much oil","A new battery","Corrosion"],bm:["Minyak terlalu banyak","Bateri baharu","Karat"]},a:2}]},
  tanya:{q:{en:"Is the white powder on the battery terminal dangerous? Can I still drive?",bm:"Cikgu, serbuk putih kat terminal bateri ni bahaya tak? Boleh drive lagi ke?"},
   a:{en:"That is corrosion, usually from acid vapour around the terminal. It is not an emergency, but it adds resistance, so the car may struggle to start. Clean it with baking soda and water while wearing gloves and glasses, and check whether the battery is more than 3 years old.",bm:"Itu ialah karat, biasanya daripada wap asid di sekitar terminal. Ia bukan kecemasan, tetapi ia menambah rintangan, jadi kereta mungkin sukar dihidupkan. Bersihkan dengan larutan soda penaik dan air sambil memakai sarung tangan dan cermin mata, dan semak sama ada bateri sudah melebihi 3 tahun."}}
 }
};

export { S };
