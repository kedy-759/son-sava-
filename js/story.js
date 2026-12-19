const Story={ch:1,cp:[0,4],flags:{},seen:0,total:0,step:0,hasKey:false,hasFuse:false,power:false,
init(){this.step=0;this.hasKey=this.hasFuse=this.power=false;return this},
objs:['Resepsiyonda bir erişim kartı bul.','Güvenlik odasına gir.','Güvenlik kaydını izle.','Hasta odasında bir sigorta bul.','Koridordaki elektrik panosunu onar.','Koridor sonundaki kapıdan ilerle.'],
spawn:[[0,10],[0,10],[-6,-6],[0,-1],[0,-1],[0,-1]],
refreshObj(){const C=CH[this.ch];if(!C)return;const g=C.goals.find(g=>(this.flags[g.f]||0)<g.n);UI.obj(g?g.t+(g.n>1?' ('+(this.flags[g.f]||0)+'/'+g.n+')':''):'Çıkış kapısına git.')},
goalsDone(){return CH[this.ch].goals.every(g=>(this.flags[g.f]||0)>=g.n)},
finish(){const c=this.flags.choiceId,all=this.seen>=this.total;let t,b;
if(c==='free'&&all){t='GİZLİ SON — UYANIŞ';b='Elif\'in serumunu çözüyorsun. Halil\'in gözlerindeki kırmızı sönüyor; yıllar sonra ilk kez kendi adıyla seslenebiliyor. St. Mary\'nin son koğuşunda üç kişi, gün doğarken birlikte dışarı çıkıyor.'}
else if(c==='publish'&&this.seen>=Math.ceil(this.total*.6)){t='İYİ SON — KAPALI DOSYA';b='Kanıtlar basına ulaşıyor. Dava yeniden açılıyor, Dr. Arda tutuklanıyor. Kurtarma ekibi Elif\'i son koğuşta canlı buluyor. Halil ise kimseye zarar vermeden karanlığa çekiliyor.'}
else{t='KÖTÜ SON — SESSİZLİK';b=c==='publish'?'Elindeki kanıt yetersiz kalıyor; kimse sana inanmıyor. Hastane yıkılıyor, son koğuş enkazın altında kalıyor.':'Elif\'i geride bırakıp kaçıyorsun. Hastane bir daha açılmıyor. Her gece koridorda ayak sesleri duyuyorsun.'}
UI.end(t,b)},
advance(n){if(this.step<n){this.step=n;UI.obj(this.objs[n]||'')}},
notes:{lobby:['Resepsiyon Defteri — 14 Mart 2008','Dr. Elif Kaya bu sabah vardiyasına gelmedi. Üçüncü gün. Müdür "kayıtları sildirin" dedi. Kimse nedenini söylemiyor. Güvenlik odasının kartı masada kalmış olmalı.'],
sec:['Güvenlik Notu','Gece 03:00 sonrası 2. koridor kamerasında bir şey var. Nöbetçi arkadaşa gösterdim, gülüp geçti. Kaseti bu masadaki kayıt cihazına koydum. Elektrik sürekli kesiliyor; sigortayı hasta odasına götürmüşler.']},
tape:'Kasette Elif\'in adı geçmiyor. Ama koridorda yürüyen şey insan değil.'};
