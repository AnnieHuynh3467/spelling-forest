/* ============ CONTENT DATA (edit freely) ============ */
const ZONES=[
 {id:'letters',name:'Letter Grove',vi:'Rặng chữ cái',module:'letters',pos:[0,-36],color:'#8b6fd6',unlock:0,
  desc:'Đường hầm tử đằng. Luyện nghe từng chữ cái, tập trung vào các cặp người Việt hay nhầm: A/E/I, B/P/V, G/J, M/N…'},
 {id:'names',name:'Name Garden',vi:'Vườn tên riêng',module:'names',pos:[31,-18],color:'#ec8fb0',unlock:0,
  desc:'Vườn hoa đào. Nghe đánh vần họ tên, tên đường, tên thị trấn kiểu Part 1, có cả "double T" và chữ đọc lặp.'},
 {id:'numbers',name:'Number River',vi:'Dòng sông con số',module:'numbers',pos:[31,18],color:'#4aa3d8',unlock:0,
  desc:'Dòng suối có đá bước. Luyện -teen/-ty, số điện thoại ("oh", "double", "triple"), giá tiền, ngày, giờ, năm.'},
 {id:'codes',name:'Code Courtyard',vi:'Sân mã số',module:'codes',pos:[0,36],color:'#5b7fe0',unlock:0,
  desc:'Sân cổ có mái cong. Luyện mã hỗn hợp: postcode UK, mã đặt chỗ, biển số xe, email.'},
 {id:'form',name:'Form Clearing',vi:'Bãi điền phiếu',module:'form',pos:[-31,18],color:'#6fb36a',unlock:15,
  desc:'Khoảng trống giữa bụi nhài sao. Hội thoại 2 giọng, điền 4 chỗ trống như đề thật (ONE WORD AND/OR A NUMBER).'},
 {id:'trap',name:'Trap Thicket',vi:'Bụi rậm cạm bẫy',module:'trap',pos:[-31,-18],color:'#b0705a',unlock:30,
  desc:'Bụi rậm tối hơn. Người nói sửa lại thông tin, đọc nhầm rồi đính chính. Đáp án luôn là thông tin cuối cùng.'}
];

/* Encyclopedia: every word in name + desc is covered by GLOSS (checked by test) */
const FLORA={
 wisteria:{en:'Wisteria',sci:'Wisteria sinensis',ipa:'wɪˈstɪəriə',vi:'Hoa tử đằng',
  desc:['Wisteria is a climbing plant with long, hanging bunches of purple flowers.','In spring, the flowers smell sweet and cover walls, arches and old trees.'],
  viDesc:'Tử đằng là cây leo có những chùm hoa tím dài rủ xuống. Vào mùa xuân, hoa toả hương ngọt ngào và phủ kín tường, cổng vòm và những cây cổ thụ.',
  notes:'climbing plant = cây leo (chữ "b" trong climb không đọc). hanging bunches = những chùm rủ xuống. Cụm hay gặp: cover walls (phủ kín tường).'},
 peach:{en:'Peach blossom',sci:'Prunus persica',ipa:'piːtʃ ˈblɒsəm',vi:'Hoa đào',
  desc:['Peach blossom is the pink flower of the peach tree.','In northern Vietnam, families decorate their homes with peach branches at Tet.'],
  viDesc:'Hoa đào là hoa màu hồng của cây đào. Ở miền Bắc Việt Nam, các gia đình trang trí nhà bằng cành đào vào dịp Tết.',
  notes:'blossom dùng cho hoa của cây ăn quả (cherry blossom, peach blossom). decorate … with … = trang trí … bằng …'},
 jasmine:{en:'Star jasmine',sci:'Trachelospermum jasminoides',ipa:'stɑː ˈdʒæzmɪn',vi:'Hoa nhài sao (lài sao)',
  desc:['Star jasmine is an evergreen climbing plant with small white flowers shaped like stars.','Its strong, sweet smell is most noticeable in the evening.'],
  viDesc:'Nhài sao là cây leo thường xanh, hoa nhỏ màu trắng hình ngôi sao. Mùi hương nồng và ngọt của nó rõ nhất vào buổi tối.',
  notes:'evergreen = thường xanh quanh năm. shaped like stars = có hình ngôi sao. noticeable: đuôi "-able" = có thể (nhận thấy).'},
 jacaranda:{en:'Jacaranda',sci:'Jacaranda mimosifolia',ipa:'ˌdʒækəˈrændə',vi:'Cây phượng tím',
  desc:['The jacaranda is a tall tree that is covered in blue-purple flowers in early summer.','In Vietnam, it is often called the purple flame tree.'],
  viDesc:'Jacaranda là cây cao, phủ đầy hoa tím xanh vào đầu hè. Ở Việt Nam, cây thường được gọi là phượng tím.',
  notes:'is covered in = được phủ kín bởi. is often called = thường được gọi là (câu bị động).'},
 frangipani:{en:'Frangipani',sci:'Plumeria rubra',ipa:'ˌfrændʒɪˈpɑːni',vi:'Hoa sứ (hoa đại)',
  desc:['Frangipani is a small tropical tree with thick branches and white flowers that have a yellow centre.','The flowers are often planted near temples and pagodas.'],
  viDesc:'Hoa sứ là cây nhiệt đới nhỏ, cành mập, hoa trắng có nhuỵ vàng. Cây thường được trồng gần đền và chùa.',
  notes:'centre là cách viết Anh-Anh (Anh-Mỹ: center). IELTS chấp nhận cả hai cách, miễn là bạn dùng nhất quán. temples and pagodas = đền và chùa.'},
 bougainvillea:{en:'Bougainvillea',sci:'Bougainvillea spectabilis',ipa:'ˌbuːɡənˈvɪliə',vi:'Hoa giấy',
  desc:['Bougainvillea is a climbing plant with bright pink or purple leaves that look like petals.','The real flowers are tiny, white and hidden in the middle.'],
  viDesc:'Hoa giấy là cây leo có những chiếc lá màu hồng hoặc tím rực rỡ trông như cánh hoa. Hoa thật rất nhỏ, màu trắng, nằm khuất ở giữa.',
  notes:'Phần màu hồng không phải cánh hoa (petals) mà là lá bắc, vì vậy câu tả viết "leaves that look like petals". look like + danh từ = trông giống.'},
 lotus:{en:'Lotus',sci:'Nelumbo nucifera',ipa:'ˈləʊtəs',vi:'Hoa sen',
  desc:['The lotus is a water plant with large round leaves and pink or white flowers.','It grows in muddy ponds, and it is widely seen as a symbol of Vietnam.'],
  viDesc:'Sen là cây thuỷ sinh có lá to tròn và hoa màu hồng hoặc trắng. Sen mọc trong ao bùn và được nhiều người xem là biểu tượng của Việt Nam.',
  notes:'muddy = nhiều bùn (mud + y). is widely seen as = được nhiều người xem là (câu bị động).'},
 hydrangea:{en:'Hydrangea',sci:'Hydrangea macrophylla',ipa:'haɪˈdreɪndʒə',vi:'Hoa cẩm tú cầu',
  desc:['Hydrangea is a bush with large round clusters of small flowers.','The colour of the flowers can change from pink to blue, depending on the soil.'],
  viDesc:'Cẩm tú cầu là cây bụi có những cụm hoa nhỏ to và tròn. Màu hoa có thể đổi từ hồng sang xanh, tuỳ vào đất trồng.',
  notes:'depending on = tuỳ thuộc vào. colour (Anh-Anh) = color (Anh-Mỹ). clusters = cụm.'},
 sunflower:{en:'Sunflower',sci:'Helianthus annuus',ipa:'ˈsʌnflaʊə',vi:'Hoa hướng dương',
  desc:['The sunflower is a tall plant with a large yellow flower head.','Young sunflowers turn to follow the sun across the sky during the day.'],
  viDesc:'Hướng dương là cây cao với bông hoa lớn màu vàng. Cây hướng dương non xoay theo mặt trời đi qua bầu trời trong suốt ban ngày.',
  notes:'follow the sun across the sky = đi theo mặt trời qua bầu trời. "young" dùng được cho cây non, không chỉ cho người.'},
 orchid:{en:'Moth orchid',sci:'Phalaenopsis',ipa:'mɒθ ˈɔːkɪd',vi:'Lan hồ điệp',
  desc:['The moth orchid is a popular indoor plant with flowers shaped like flying moths.','Its flowers can last for two or three months.'],
  viDesc:'Lan hồ điệp là cây trồng trong nhà được ưa chuộng, hoa có hình như những con bướm đang bay. Hoa có thể nở bền hai đến ba tháng.',
  notes:'moth /mɒθ/ và month /mʌnθ/ là cặp từ rất dễ nghe nhầm. can last for = có thể kéo dài trong.'},
 oak:{en:'Oak',sci:'Quercus robur',ipa:'əʊk',vi:'Cây sồi',
  desc:['The oak is a strong, slow-growing tree that can live for hundreds of years.','Its nuts, called acorns, are food for many birds and animals.'],
  viDesc:'Sồi là cây chắc khoẻ, lớn chậm, có thể sống hàng trăm năm. Quả của nó, gọi là quả sồi, là thức ăn cho nhiều loài chim và động vật.',
  notes:'hundreds of years = hàng trăm năm. acorn /ˈeɪkɔːn/: chữ "a" đọc là /eɪ/.'},
 banyan:{en:'Banyan',sci:'Ficus benghalensis',ipa:'ˈbænjən',vi:'Cây đa',
  desc:['The banyan is a huge fig tree whose roots hang down from its branches and grow into new trunks.','In Vietnamese villages, an old banyan tree often stands near the communal house.'],
  viDesc:'Cây đa là một loài cây họ sung khổng lồ, rễ của nó rủ xuống từ cành rồi mọc thành thân mới. Ở các làng quê Việt Nam, cây đa cổ thụ thường đứng gần đình làng.',
  notes:'whose = mà … của nó (đại từ quan hệ chỉ sở hữu). communal house = đình làng.'},
 maple:{en:'Japanese maple',sci:'Acer palmatum',ipa:'ˌdʒæpəˈniːz ˈmeɪpl',vi:'Cây phong Nhật',
  desc:['The Japanese maple is a small tree with leaves shaped like an open hand.','Its leaves turn bright red and orange in autumn.'],
  viDesc:'Phong Nhật là cây nhỏ có lá hình bàn tay xoè. Lá của nó chuyển sang màu đỏ và cam rực rỡ vào mùa thu.',
  notes:'shaped like an open hand = có hình bàn tay xoè. autumn (Anh-Anh) = fall (Anh-Mỹ); chữ "n" cuối của autumn không đọc.'},
 cat:{en:'{name} the cat',sci:'Felis catus',ipa:'kæt',vi:'Mèo {name}',
  desc:['{name} is a small, curious cat who lives in this forest and loves climbing trees.','Cats can hear very high sounds, so {name} is a good listening partner!'],
  viDesc:'{name} là một chú mèo nhỏ tò mò sống trong khu rừng này và rất thích trèo cây. Mèo nghe được những âm thanh rất cao, nên {name} là một bạn luyện nghe rất cừ!',
  notes:'curious = tò mò. "so" = vì vậy (nối nguyên nhân và kết quả). listening partner = bạn luyện nghe.'}
};

/* Glossary: word -> [Vietnamese, IPA (UK), part of speech] */
const GLOSS={
wisteria:['tử đằng (cây hoa leo)','wɪˈstɪəriə','n'],is:['là / thì (to be)','ɪz','v'],a:['một','ə','mạo từ'],an:['một (trước nguyên âm)','ən','mạo từ'],the:['(mạo từ xác định)','ðə','mạo từ'],
climbing:['leo (cây leo)','ˈklaɪmɪŋ','adj'],plant:['cây, thực vật','plɑːnt','n'],planted:['được trồng','ˈplɑːntɪd','v'],with:['với, có','wɪð','prep'],long:['dài','lɒŋ','adj'],
hanging:['treo, rủ xuống','ˈhæŋɪŋ','adj'],hang:['treo, rủ xuống','hæŋ','v'],bunch:['chùm, bó','bʌntʃ','n'],of:['của','ɒv','prep'],purple:['tím','ˈpɜːpl','adj'],flower:['hoa','ˈflaʊə','n'],
in:['trong, vào (mùa/tháng)','ɪn','prep'],spring:['mùa xuân','sprɪŋ','n'],smell:['có mùi; mùi hương','smel','v/n'],sweet:['ngọt ngào, thơm dịu','swiːt','adj'],and:['và','ænd','conj'],
cover:['phủ, che kín','ˈkʌvə','v'],covered:['được phủ kín','ˈkʌvəd','adj'],wall:['bức tường','wɔːl','n'],arch:['cổng vòm, mái vòm','ɑːtʃ','n'],old:['già, cổ, cũ','əʊld','adj'],tree:['cây (thân gỗ)','triː','n'],
peach:['quả đào; cây đào','piːtʃ','n'],blossom:['hoa (của cây ăn quả)','ˈblɒsəm','n'],pink:['hồng','pɪŋk','adj'],northern:['thuộc miền Bắc','ˈnɔːðən','adj'],vietnam:['Việt Nam (tên riêng)','ˌvjetˈnæm','n'],
family:['gia đình','ˈfæməli','n'],decorate:['trang trí','ˈdekəreɪt','v'],their:['của họ','ðeə','det'],home:['nhà, tổ ấm','həʊm','n'],branch:['cành cây','brɑːntʃ','n'],at:['vào (dịp), tại','æt','prep'],tet:['Tết','tet','n'],
star:['ngôi sao','stɑː','n'],jasmine:['hoa nhài','ˈdʒæzmɪn','n'],evergreen:['thường xanh (không rụng lá)','ˈevəɡriːn','adj'],small:['nhỏ','smɔːl','adj'],white:['trắng','waɪt','adj'],
shaped:['có hình (dạng)','ʃeɪpt','adj'],like:['giống như','laɪk','prep'],its:['của nó','ɪts','det'],strong:['mạnh, nồng; chắc khoẻ','strɒŋ','adj'],most:['nhất, nhiều nhất','məʊst','adv'],
noticeable:['dễ nhận thấy','ˈnəʊtɪsəbl','adj'],evening:['buổi tối','ˈiːvnɪŋ','n'],jacaranda:['phượng tím','ˌdʒækəˈrændə','n'],tall:['cao','tɔːl','adj'],that:['mà, cái mà (đại từ quan hệ)','ðæt','pron'],
blue:['xanh lam','bluː','adj'],early:['đầu (giai đoạn), sớm','ˈɜːli','adj'],summer:['mùa hè','ˈsʌmə','n'],it:['nó','ɪt','pron'],often:['thường, hay','ˈɒfn','adv'],called:['được gọi là','kɔːld','v'],
flame:['ngọn lửa','fleɪm','n'],frangipani:['hoa sứ (hoa đại)','ˌfrændʒɪˈpɑːni','n'],tropical:['nhiệt đới','ˈtrɒpɪkl','adj'],thick:['dày, mập','θɪk','adj'],have:['có','hæv','v'],yellow:['vàng','ˈjeləʊ','adj'],
centre:['tâm, phần giữa (Anh-Anh)','ˈsentə','n'],are:['là / thì (số nhiều)','ɑː','v'],near:['gần','nɪə','prep'],temple:['đền, chùa','ˈtempl','n'],pagoda:['chùa','pəˈɡəʊdə','n'],
bougainvillea:['hoa giấy','ˌbuːɡənˈvɪliə','n'],bright:['rực rỡ, sáng','braɪt','adj'],or:['hoặc','ɔː','conj'],leaves:['lá (số nhiều của leaf)','liːvz','n'],leaf:['lá','liːf','n'],look:['trông (có vẻ)','lʊk','v'],
petal:['cánh hoa','ˈpetl','n'],real:['thật','rɪəl','adj'],tiny:['rất nhỏ, tí hon','ˈtaɪni','adj'],hidden:['bị giấu, ẩn','ˈhɪdn','adj'],middle:['phần giữa','ˈmɪdl','n'],
lotus:['hoa sen','ˈləʊtəs','n'],water:['nước; (cây) sống dưới nước','ˈwɔːtə','n'],large:['lớn','lɑːdʒ','adj'],round:['tròn','raʊnd','adj'],grow:['mọc, lớn lên','ɡrəʊ','v'],muddy:['lầy, đầy bùn','ˈmʌdi','adj'],
pond:['ao','pɒnd','n'],widely:['rộng rãi','ˈwaɪdli','adv'],seen:['được xem (là)','siːn','v'],as:['như, là','æz','prep'],symbol:['biểu tượng','ˈsɪmbl','n'],
hydrangea:['cẩm tú cầu','haɪˈdreɪndʒə','n'],bush:['bụi cây','bʊʃ','n'],cluster:['cụm, chùm','ˈklʌstə','n'],colour:['màu sắc (Anh-Anh)','ˈkʌlə','n'],can:['có thể','kæn','modal'],change:['thay đổi','tʃeɪndʒ','v'],
from:['từ','frɒm','prep'],to:['đến, sang; để','tuː','prep'],depend:['phụ thuộc (depending on = tuỳ vào)','dɪˈpend','v'],on:['vào, trên','ɒn','prep'],soil:['đất trồng','sɔɪl','n'],
sunflower:['hoa hướng dương','ˈsʌnflaʊə','n'],head:['đầu; bông (hoa)','hed','n'],young:['non, trẻ','jʌŋ','adj'],turn:['quay, xoay; chuyển (màu)','tɜːn','v'],follow:['đi theo','ˈfɒləʊ','v'],sun:['mặt trời','sʌn','n'],
across:['băng qua, ngang qua','əˈkrɒs','prep'],sky:['bầu trời','skaɪ','n'],during:['trong suốt','ˈdjʊərɪŋ','prep'],day:['ban ngày, ngày','deɪ','n'],
moth:['bướm đêm','mɒθ','n'],orchid:['hoa lan','ˈɔːkɪd','n'],popular:['phổ biến, được ưa chuộng','ˈpɒpjələ','adj'],indoor:['trong nhà','ˈɪndɔː','adj'],flying:['đang bay','ˈflaɪɪŋ','adj'],
last:['kéo dài, bền','lɑːst','v'],for:['trong (khoảng thời gian); cho','fɔː','prep'],two:['hai','tuː','num'],three:['ba','θriː','num'],month:['tháng','mʌnθ','n'],
oak:['cây sồi','əʊk','n'],slow:['chậm','sləʊ','adj'],live:['sống','lɪv','v'],hundred:['trăm (hundreds of = hàng trăm)','ˈhʌndrəd','n'],year:['năm','jɪə','n'],nut:['quả hạch','nʌt','n'],
acorn:['quả sồi','ˈeɪkɔːn','n'],food:['thức ăn','fuːd','n'],many:['nhiều','ˈmeni','det'],bird:['chim','bɜːd','n'],animal:['động vật','ˈænɪml','n'],
banyan:['cây đa','ˈbænjən','n'],huge:['khổng lồ','hjuːdʒ','adj'],fig:['cây họ sung/vả','fɪɡ','n'],whose:['mà … của nó','huːz','pron'],root:['rễ','ruːt','n'],down:['xuống','daʊn','adv'],
into:['thành, vào trong','ˈɪntuː','prep'],new:['mới','njuː','adj'],trunk:['thân cây','trʌŋk','n'],vietnamese:['(thuộc) Việt Nam','ˌvjetnəˈmiːz','adj'],village:['làng','ˈvɪlɪdʒ','n'],
stand:['đứng, nằm (ở vị trí)','stænd','v'],communal:['chung, của cộng đồng (communal house = đình làng)','ˈkɒmjʊnl','adj'],house:['ngôi nhà','haʊs','n'],
japanese:['(thuộc) Nhật Bản','ˌdʒæpəˈniːz','adj'],maple:['cây phong','ˈmeɪpl','n'],open:['mở, xoè','ˈəʊpən','adj'],hand:['bàn tay','hænd','n'],red:['đỏ','red','adj'],orange:['cam','ˈɒrɪndʒ','adj'],
autumn:['mùa thu (Anh-Anh)','ˈɔːtəm','n'],curious:['tò mò','ˈkjʊəriəs','adj'],cat:['con mèo','kæt','n'],who:['người/con mà','huː','pron'],this:['này','ðɪs','det'],forest:['khu rừng','ˈfɒrɪst','n'],
love:['rất thích, yêu','lʌv','v'],hear:['nghe thấy','hɪə','v'],very:['rất','ˈveri','adv'],high:['cao','haɪ','adj'],sound:['âm thanh','saʊnd','n'],so:['vì vậy','səʊ','conj'],good:['tốt, giỏi','ɡʊd','adj'],
listen:['lắng nghe','ˈlɪsn','v'],partner:['bạn đồng hành, cộng sự','ˈpɑːtnə','n']
};
function glossLookup(w){
  w=w.toLowerCase().replace(/[^a-z']/g,'');
  if(!w)return null;
  const tries=[w];
  if(w.endsWith("'s"))tries.push(w.slice(0,-2));
  if(w.endsWith('ies'))tries.push(w.slice(0,-3)+'y');
  if(w.endsWith('s'))tries.push(w.slice(0,-1));
  if(w.endsWith('es'))tries.push(w.slice(0,-2));
  if(w.endsWith('ed'))tries.push(w.slice(0,-2),w.slice(0,-1));
  if(w.endsWith('ing'))tries.push(w.slice(0,-3),w.slice(0,-3)+'e');
  for(const t of tries)if(GLOSS[t])return {key:t,vi:GLOSS[t][0],ipa:GLOSS[t][1],pos:GLOSS[t][2]};
  return null;
}
if(typeof module!=='undefined')module.exports={ZONES,FLORA,GLOSS,glossLookup};
