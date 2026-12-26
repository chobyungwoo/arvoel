// 하루에 하나씩 공개할 글 31편. 관리자 화면에서 불러와 '하루 1개씩' 예약합니다. 확인일 2026-12-26.
// 원문의 사실만 참고해 새로 쓴 글입니다(원문 문장·사진을 옮기지 않음). 줄 순서:
// 주제 | 기관 | 원문 주소 | 원문 날짜 | 원문 제목 | 확인용 사실
// 한글 제목 / 5~7살 문장 / 낱말 / 퀴즈 / 8~10살 문장 / 낱말 / 퀴즈, 이어서 영어도 같은 순서. 퀴즈는 '질문~정답~오답~오답'.
const FROM = {
  K: ['대한민국 정책브리핑 (korea.kr)', '공공누리 1유형 (글만, 사진 제외)', 'https://www.korea.kr/news/policyNewsView.do?newsId='],
  O: ['NOAA National Ocean Service (noaa.gov)', '미국 정부 저작물 (따로 표시된 자료 제외)', 'https://oceanservice.noaa.gov/facts/'],
  N: ['NASA (nasa.gov)', 'NASA 이용 지침 (로고·후원 표시 금지)', 'https://science.nasa.gov/'],
  S: ['NASA (nasa.gov)', 'NASA 이용 지침 (로고·후원 표시 금지)', 'https://spaceplace.nasa.gov/'],
  P: ['National Park Service (nps.gov)', '미국 정부 저작물 (따로 표시된 자료 제외)', 'https://www.nps.gov/']
};
const RAW = `
문화|K|148977003|2026-12-02|'한지 제작의 전통 지식과 기술' 유네스코 인류무형유산 됐다|12월 2일 등재 결정, 우리나라 24번째, 닥나무 껍질, 외발뜨기, '백 번의 손길'
우리 종이 한지가 세계의 유산이 됐어요
한지는 우리나라의 옛 종이예요.|닥나무 껍질로 만들어요.|한지 만드는 기술이 세계의 소중한 유산이 됐어요.
한지:우리나라의 전통 종이|껍질:나무의 겉을 싼 부분|유산:옛날부터 물려받은 소중한 것
한지는 무엇인가요?~종이~과자~신발|한지는 무엇으로 만드나요?~닥나무 껍질~모래~유리
한지 만드는 기술이 유네스코 인류무형유산이 됐어요.|2026년 12월 2일에 결정된 일이에요.|한지는 닥나무 껍질처럼 자연에서 얻은 재료로 만들어요.|대나무 발을 앞뒤와 좌우로 흔들며 종이를 떠요.|손이 백 번 간다고 할 만큼 정성이 필요해요.|우리나라의 인류무형유산은 모두 24건이 됐어요.
무형유산:기술이나 노래처럼 모양이 없는 유산|재료:무엇을 만드는 데 쓰는 것|정성:온 힘을 다하는 마음
한지를 뜰 때 흔드는 것은?~대나무 발~쇠 냄비~유리컵|우리나라의 인류무형유산은 몇 건이 됐나요?~24건~2건~100건
Korean Paper Becomes a World Treasure
Hanji is Korea's old kind of paper.|It is made from tree bark.|Making hanji is now a world treasure.
paper:thin sheets we write on|bark:the outside of a tree|treasure:something very special
What is hanji?~Paper~Candy~Shoes|What is hanji made from?~Tree bark~Sand~Glass
UNESCO added the skill of making hanji to its heritage list.|This was decided on December 2, 2026.|Hanji is made from natural things, such as mulberry bark.|Makers shake a bamboo screen back and forth to form each sheet.|People say it takes a hundred touches to make hanji.|Korea now has 24 items on this list.
heritage:special things passed down over time|bamboo:a tall plant with a hard stem|skill:something you learn to do well
What do hanji makers shake?~A bamboo screen~An iron pot~A glass cup|How many items does Korea have on the list?~24~2~100

우주|N|jupiter/jupiter-facts/|2026-10-15|Jupiter Facts|가장 큰 행성, 지구보다 11배 넓음, 대적점은 지구보다 큰 폭풍, 공식 위성 115개, 큰 위성 4개는 1610년 갈릴레이가 관찰
가장 큰 행성, 목성
목성은 태양의 행성 중에서 가장 커요.|지구보다 훨씬 커요.|목성에는 커다란 빨간 폭풍이 있어요.
행성:태양 둘레를 도는 큰 천체|폭풍:아주 세게 부는 바람|목성:태양계에서 가장 큰 행성
태양의 행성 중 가장 큰 것은?~목성~지구~화성|목성의 큰 폭풍은 무슨 색인가요?~빨간색~초록색~보라색
목성은 태양계에서 가장 큰 행성이에요.|너비가 지구의 11배나 돼요.|목성에는 '대적점'이라는 아주 큰 폭풍이 있어요.|이 폭풍은 지구보다 크고 수백 년 동안 불고 있어요.|공식으로 인정된 목성의 달은 115개예요.|가장 큰 달 네 개는 1610년에 갈릴레이가 망원경으로 봤어요.
태양계:태양과 그 둘레를 도는 천체들|너비:옆으로 잰 길이|망원경:멀리 있는 것을 크게 보는 도구
목성의 너비는 지구의 몇 배인가요?~11배~2배~100배|목성의 큰 달 네 개를 망원경으로 본 사람은?~갈릴레이~에디슨~라이트 형제
Jupiter, the Biggest Planet
Jupiter is the biggest planet near our Sun.|It is much bigger than Earth.|It has a giant red storm.
planet:a big ball that goes around a star|storm:very strong wind|giant:very, very big
Which planet is the biggest?~Jupiter~Earth~Mars|What color is the giant storm?~Red~Green~Purple
Jupiter is the largest planet in our solar system.|It is 11 times wider than Earth.|It has a huge storm called the Great Red Spot.|The storm is bigger than Earth and has lasted for hundreds of years.|Jupiter has 115 officially recognized moons.|Galileo saw its four largest moons with a telescope in 1610.
solar system:the Sun and everything around it|moon:a natural object that circles a planet|telescope:a tool to see faraway things
How much wider than Earth is Jupiter?~11 times~2 times~100 times|Who saw the four big moons in 1610?~Galileo~Edison~The Wright brothers

동물·자연|O|seahorse.html|2026-09-23|How do seahorses differ from all other animals?|수컷이 새끼를 낳음, 임신 2~4주, 수십 마리~1,000마리, 피부색을 주변에 맞춤, 바다풀에 매달림
아빠가 아기를 낳는 해마
해마는 바다에 사는 물고기예요.|해마는 아빠가 아기를 낳아요.|몸 색깔도 바꿀 수 있어요.
해마:말 머리를 닮은 물고기|아빠:아기의 남자 부모|색깔:빨강, 파랑 같은 빛깔
해마는 누가 아기를 낳나요?~아빠~할머니~이모|해마가 바꿀 수 있는 것은?~몸 색깔~신발~이름
해마는 수컷이 새끼를 낳는 아주 특별한 동물이에요.|암컷이 수컷의 배에 있는 주머니에 알을 옮겨요.|수컷은 보통 2주에서 4주 동안 알을 품어요.|한 번에 많게는 1,000마리나 되는 새끼가 나와요.|해마는 바다풀을 붙잡고 살아요.|몸 색을 주변과 비슷하게 바꿔 몸을 숨겨요.
수컷:동물의 남자|주머니:물건을 넣는 작은 곳|바다풀:바닷속에서 자라는 풀
해마의 알은 어디에서 자라나요?~수컷의 주머니~모래 속~나무 위|해마는 왜 색을 바꾸나요?~몸을 숨기려고~잠을 깨려고~노래하려고
Seahorse Dads Have the Babies
A seahorse is a fish in the sea.|Seahorse dads have the babies.|Seahorses can change color.
seahorse:a fish with a head like a horse|dad:a father|color:red, blue or green
Who has the seahorse babies?~The dad~The grandma~The aunt|What can seahorses change?~Their color~Their shoes~Their name
Seahorses are special because the males give birth.|The female puts her eggs into a pouch on the male.|He usually carries them for two to four weeks.|As many as 1,000 babies can come out at one time.|Seahorses hold on to seagrass in shallow water.|They change color to match what is around them.
male:a boy animal|pouch:a small pocket|seagrass:grass that grows in the sea
Where do seahorse eggs grow?~In the male's pouch~In the sand~In a tree|Why do seahorses change color?~To hide~To wake up~To sing

발명|P|wrbr/learn/historyculture/thefirstflight.htm|2015-04-14|1903-The First Flight|1903년 12월 17일, 첫 비행 약 120피트(약 37m), 넷째 비행 852피트(약 260m) 59초, 글라이더 1,000번 넘게 연습
라이트 형제가 하늘을 날았어요
라이트 형제는 비행기를 만들었어요.|먼저 글라이더로 많이 연습했어요.|드디어 하늘을 날았어요!
비행기:하늘을 나는 탈것|형제:형과 남동생|연습:잘하려고 여러 번 하는 것
라이트 형제가 만든 것은?~비행기~자전거 도로~배|날기 전에 무엇을 했나요?~연습~낮잠~수영
윌버와 오빌 라이트는 비행기를 만든 형제예요.|두 사람은 글라이더로 1,000번 넘게 하늘을 미끄러졌어요.|1903년 12월 17일에 엔진을 단 비행기로 날았어요.|첫 비행 거리는 약 37미터였어요.|그날 네 번째 비행에서는 약 260미터를 날았어요.|그때 하늘에 떠 있던 시간은 59초였어요.
글라이더:엔진 없이 바람을 타는 비행기|엔진:기계를 움직이는 장치|거리:얼마나 멀리 떨어졌는지 나타낸 길이
라이트 형제가 비행기로 난 해는?~1903년~2003년~1503년|네 번째 비행은 몇 초 동안이었나요?~59초~5초~1,000초
The Wright Brothers Fly
The Wright brothers made an airplane.|First, they practiced a lot with gliders.|Then they flew!
airplane:a machine that flies|brothers:boys with the same parents|practice:to do something again and again
What did the Wright brothers make?~An airplane~A road~A boat|What did they do first?~Practice~Nap~Swim
Wilbur and Orville Wright were brothers who built an airplane.|They made more than 1,000 flights with gliders.|On December 17, 1903, they flew an airplane with an engine.|The first flight went about 120 feet.|The fourth flight that day went 852 feet.|It lasted 59 seconds.
glider:a plane with no engine|engine:a machine that makes things move|distance:how far something is
When did the Wright brothers fly with an engine?~1903~2003~1503|How long was the fourth flight?~59 seconds~5 seconds~1,000 seconds

과학|O|whysalty.html|2026-09-23|Why is the ocean salty?|소금은 땅의 바위와 바다 밑 구멍에서 옴, 빗물이 바위를 깎고 강이 바다로 옮김
바닷물은 왜 짤까요?
바닷물은 짜요.|소금은 땅에 있는 바위에서 왔어요.|비와 강이 소금을 바다로 옮겨요.
소금:짠맛이 나는 가루|바위:아주 큰 돌|강:길게 흐르는 물
바닷물은 무슨 맛인가요?~짠맛~단맛~매운맛|소금을 바다로 옮기는 것은?~강~기차~새
바다의 소금은 두 곳에서 와요.|하나는 땅에 있는 바위예요.|빗물이 바위를 아주 조금씩 녹여요.|녹은 것은 시냇물과 강을 따라 바다로 가요.|다른 하나는 바다 밑바닥의 갈라진 틈이에요.|땅속 열로 뜨거워진 물이 틈에서 나오며 소금 성분을 내보내요.
성분:무엇을 이루는 작은 것들|틈:벌어진 작은 사이|바닥:가장 아래쪽
빗물이 조금씩 녹이는 것은?~바위~구름~물고기|바다 소금이 오는 다른 곳은?~바다 밑바닥의 틈~하늘의 별~나뭇잎
Why Is the Sea Salty?
Sea water is salty.|The salt comes from rocks on land.|Rain and rivers carry it to the sea.
salt:white stuff that tastes salty|rock:a big, hard stone|river:a long line of moving water
How does sea water taste?~Salty~Sweet~Spicy|What carries salt to the sea?~Rivers~Trains~Birds
Ocean salt comes from two places.|One is the rocks on land.|Rain slowly wears the rocks away.|Streams and rivers carry the tiny bits to the ocean.|The other place is openings in the seafloor.|Hot water comes out of them and carries minerals into the sea.
mineral:a natural material found in rocks|seafloor:the bottom of the sea|stream:a small river
What does rain slowly wear away?~Rocks~Clouds~Fish|Where else does ocean salt come from?~Openings in the seafloor~Stars~Leaves

스포츠|K|148973575|2026-10-15|대한민국 스포츠유산 거점 '국립스포츠박물관' 개관|10월 15일 개관, 서울 올림픽공원, 스포츠 분야 최초 국립박물관, 자료 7만 점, 1947년 보스턴마라톤 서윤복 메달, 1988 굴렁쇠, 어린이박물관
스포츠 박물관이 문을 열었어요
서울에 스포츠 박물관이 생겼어요.|메달과 운동복을 볼 수 있어요.|어린이 박물관도 있어요.
박물관:소중한 물건을 모아 보여 주는 곳|메달:잘한 사람에게 주는 상|운동:몸을 움직이는 일
서울에 새로 생긴 박물관은?~스포츠 박물관~과자 박물관~우산 박물관|박물관에서 볼 수 있는 것은?~메달~공룡 알~로켓
2026년 10월 15일 국립스포츠박물관이 문을 열었어요.|서울 올림픽공원 안에 있어요.|스포츠를 다루는 첫 국립박물관이에요.|박물관이 모은 자료는 7만 점이나 돼요.|1947년 보스턴 마라톤에서 우승한 서윤복 선수의 메달도 있어요.|1988년 서울 올림픽 개회식에 나온 굴렁쇠도 볼 수 있어요.
국립:나라에서 세운 것|마라톤:아주 먼 길을 달리는 경기|굴렁쇠:막대로 굴리며 노는 둥근 테
국립스포츠박물관은 어디에 있나요?~올림픽공원~제주도 바다~남산 꼭대기|서윤복 선수가 우승한 경기는?~마라톤~수영~양궁
A Sports Museum Opens in Seoul
Seoul has a new sports museum.|You can see medals and sports clothes.|There is a children's museum, too.
museum:a place to see special things|medal:a prize for doing well|sport:a game that moves your body
What kind of museum is new?~A sports museum~A candy museum~An umbrella museum|What can you see there?~Medals~Dinosaur eggs~Rockets
The National Sports Museum opened on October 15, 2026.|It is in Olympic Park in Seoul.|It is Korea's first national museum about sports.|It has collected 70,000 items.|One is the medal Suh Yun-bok won at the 1947 Boston Marathon.|You can also see the hoop from the opening of the 1988 Seoul Olympics.
national:run by a country|marathon:a very long running race|hoop:a round ring you can roll
Where is the museum?~In Olympic Park~Under the sea~On top of a tower|What race did Suh Yun-bok win?~A marathon~A swimming race~A bike race

동물·자연|O|starfish.html|2026-09-23|Are starfish really fish?|물고기가 아님, 아가미·비늘·지느러미 없음, 피 대신 바닷물, 관발, 팔 10·20·40개인 종도 있음, 팔 재생
불가사리는 물고기가 아니에요
불가사리는 바다에 살아요.|하지만 물고기가 아니에요.|팔을 잃어도 다시 자라요.
불가사리:별 모양의 바다 동물|팔:몸에서 길게 뻗은 부분|바다:아주 넓은 짠물
불가사리는 어떤 모양인가요?~별~네모~달걀|불가사리의 팔은 잃으면 어떻게 되나요?~다시 자라요~꽃이 돼요~돌이 돼요
불가사리는 이름과 달리 물고기와는 다른 동물이에요.|물고기에게 있는 아가미와 비늘, 지느러미가 없어요.|몸속에는 피 대신 바닷물이 돌아요.|아래쪽에 있는 작은 관 모양 발로 움직여요.|팔이 다섯 개인 것이 많지만 40개인 종류도 있어요.|팔 하나를 잃으면 다시 자라게 할 수 있어요.
아가미:물고기가 물속에서 숨 쉬는 곳|비늘:물고기 몸을 덮은 얇은 조각|종류:비슷한 것끼리 나눈 갈래
불가사리의 몸속을 도는 것은?~바닷물~우유~공기|불가사리에게 없는 것은?~지느러미~팔~발
Starfish Are Not Fish
Starfish live in the sea.|But they are not fish.|They can grow a lost arm again.
starfish:a sea animal shaped like a star|arm:a long part of the body|sea:very big salty water
What shape is a starfish?~A star~A square~An egg|What happens to a lost arm?~It grows again~It becomes a flower~It becomes a rock
Starfish are also called sea stars, and they are not fish.|They have no gills, scales or fins.|Sea water moves through their bodies instead of blood.|They move with tiny tube feet under their bodies.|Many have five arms, but some kinds have 40.|If a sea star loses an arm, it can grow it back.
gills:parts a fish uses to breathe|scales:thin plates on a fish|fin:a part that helps a fish swim
What moves through a sea star's body?~Sea water~Milk~Air|What does a sea star not have?~Fins~Arms~Feet

우주|N|saturn/facts/|2026-10-15|Saturn: Facts|태양에서 여섯째, 둘째로 큼, 하루 10.7시간, 1년은 지구의 29.4년, 위성 274개(2025년 3월), 고리는 혜성·소행성·부서진 위성 조각으로 추정
고리가 멋진 토성
토성은 큰 행성이에요.|둘레에 멋진 고리가 있어요.|토성에는 달이 아주 많아요.
토성:고리가 있는 큰 행성|고리:둥근 모양의 띠|달:행성 둘레를 도는 천체
토성 둘레에 있는 것은?~고리~울타리~무지개|토성에 아주 많은 것은?~달~나무~자동차
토성은 태양에서 여섯 번째로 가까운 행성이에요.|태양계에서 목성 다음으로 커요.|토성의 하루는 약 10.7시간으로 지구보다 짧아요.|하지만 토성의 한 해는 지구의 약 29년과 같아요.|2025년 3월까지 확인된 달은 274개예요.|고리는 혜성이나 소행성, 부서진 달의 조각이라고 생각해요.
소행성:태양 둘레를 도는 작은 바위|조각:큰 것에서 떨어진 작은 부분|확인:맞는지 알아보는 것
토성은 태양계에서 몇 번째로 큰가요?~두 번째~다섯 번째~여덟 번째|토성의 하루는 지구의 하루보다 어떤가요?~짧아요~똑같아요~훨씬 길어요
Saturn and Its Rings
Saturn is a big planet.|It has beautiful rings.|It has many, many moons.
Saturn:a big planet with rings|ring:a round band|moon:something that circles a planet
What is around Saturn?~Rings~A fence~A rainbow|What does Saturn have many of?~Moons~Trees~Cars
Saturn is the sixth planet from the Sun.|It is the second-largest planet in our solar system.|A day on Saturn is only about 10.7 hours long.|But one year there is about 29 Earth years.|As of March 2025, Saturn had 274 confirmed moons.|Its rings may be pieces of comets, asteroids or broken moons.
asteroid:a small rock that circles the Sun|piece:a small part of something|confirmed:checked and found to be true
How big is Saturn among the planets?~Second-largest~Fifth-largest~Smallest|How long is a day on Saturn?~Shorter than on Earth~The same as on Earth~Much longer than on Earth

문화|K|148975017|2026-11-04|한글 점자 100주년, 국내 첫 점자 교원 20명 배출|11월 4일 한글 점자의 날, 100주년, 첫 점자 교원 20명, 손으로 읽음
손끝으로 읽는 글자, 점자
점자는 손으로 읽는 글자예요.|볼록한 점을 만져서 읽어요.|한글 점자가 100살이 됐어요.
점자:손으로 만져 읽는 글자|볼록:밖으로 톡 튀어나온 모양|한글:우리나라 글자
점자는 무엇으로 읽나요?~손~코~발|한글 점자는 몇 살이 됐나요?~100살~5살~10살
11월 4일은 '한글 점자의 날'이에요.|2026년은 한글 점자가 나온 지 100년이 되는 해예요.|점자는 볼록한 점으로 만든 글자예요.|앞을 보기 어려운 사람이 손끝으로 읽어요.|올해 점자를 가르치는 첫 점자 교원 20명이 나왔어요.|이 선생님들은 따로 120시간 넘게 공부했어요.
교원:가르치는 일을 하는 사람|손끝:손가락의 끝부분|기념:뜻깊은 일을 잊지 않는 것
한글 점자의 날은 언제인가요?~11월 4일~5월 5일~1월 1일|올해 처음 나온 점자 교원은 몇 명인가요?~20명~2명~500명
Braille: Letters You Can Touch
You read braille with your fingers.|You touch small, raised dots.|Korean braille is 100 years old.
braille:letters made of raised dots|dot:a small round mark|finger:a part of your hand
What do you use to read braille?~Fingers~Your nose~Your feet|How old is Korean braille?~100 years~5 years~10 years
November 4 is Korean Braille Day.|In 2026, Korean braille turned 100 years old.|Braille is writing made of raised dots.|People who cannot see well read it with their fingertips.|This year, 20 people became Korea's first certified braille teachers.|They finished more than 120 hours of extra lessons.
certified:officially allowed to do a job|fingertip:the end of a finger|raised:higher than what is around it
When is Korean Braille Day?~November 4~May 5~January 1|How many first braille teachers were there?~20~2~500

과학|S|blue-sky/en/|2022-08-29|Why Is the Sky Blue?|햇빛은 여러 색이 섞임, 공기 알갱이가 파란빛을 사방으로 흩뜨림, 파란빛 파장이 짧음
하늘은 왜 파랄까요?
햇빛에는 여러 색이 들어 있어요.|파란빛은 하늘에서 넓게 퍼져요.|그래서 하늘이 파랗게 보여요.
햇빛:해에서 오는 빛|하늘:머리 위의 높고 넓은 곳|퍼지다:여기저기로 넓게 가다
햇빛에는 무엇이 들어 있나요?~여러 색~소리~소금|넓게 퍼지는 빛은 무슨 색인가요?~파란색~검은색~갈색
햇빛은 하얗게 보여도 무지개 색이 모두 섞여 있어요.|빛은 물결처럼 움직여요.|파란빛은 빨간빛보다 물결이 짧아요.|햇빛은 공기 속 아주 작은 알갱이에 부딪혀요.|이때 짧은 파란빛이 사방으로 더 많이 흩어져요.|그래서 낮에는 하늘이 파랗게 보여요.
알갱이:아주 작고 둥근 것|사방:모든 쪽|흩어지다:여기저기로 퍼지다
빨간빛보다 물결이 짧은 빛은?~파란빛~하얀 소리~까만 돌|햇빛은 무엇에 부딪히나요?~공기 속 알갱이~유리 지붕~비행기
Why Is the Sky Blue?
Sunlight has many colors in it.|Blue light spreads all over the sky.|So the sky looks blue.
sunlight:light from the Sun|sky:the space above us|spread:to go everywhere
What is in sunlight?~Many colors~Sounds~Salt|What color of light spreads a lot?~Blue~Black~Brown
Sunlight looks white, but it holds all the colors of the rainbow.|Light travels in waves.|Blue light has shorter waves than red light.|Sunlight hits tiny bits of air around Earth.|The short blue waves scatter more in all directions.|That is why we see a blue sky in the daytime.
wave:a shape that goes up and down|scatter:to go in many directions|rainbow:a band of colors in the sky
Which light has shorter waves?~Blue light~Red light~They are the same|What does sunlight hit?~Tiny bits of air~A glass roof~An airplane

동물·자연|P|subjects/bats/echolocation.htm|2024-10-17|Echolocation - Bats|초음파를 내고 되돌아온 소리로 길과 벌레를 찾음, 사람이 못 듣는 높은 소리, 과학자는 특별한 마이크로 녹음
박쥐는 소리로 길을 찾아요
박쥐는 소리를 내요.|소리가 부딪혀 다시 돌아와요.|박쥐는 그 소리로 벌레를 찾아요.
박쥐:밤에 나는 동물|소리:귀로 듣는 것|벌레:작은 곤충
박쥐는 무엇으로 길을 찾나요?~소리~지도~냄새 나는 꽃|박쥐가 찾는 먹이는?~벌레~사탕~종이
박쥐는 어두운 곳에서도 소리로 길과 먹이를 찾아요.|박쥐가 내는 소리는 아주 높아서 사람은 들을 수 없어요.|이런 소리를 '초음파'라고 해요.|초음파는 물체에 부딪혀 박쥐의 귀로 돌아와요.|박쥐는 자기가 낸 소리를 잘 알아들어요.|과학자는 특별한 마이크로 녹음해 박쥐를 연구해요.
초음파:사람이 못 듣는 높은 소리|물체:모양이 있는 것|녹음:소리를 담아 두는 것
사람이 듣지 못하는 높은 소리는?~초음파~자장가~종소리|초음파는 물체에 부딪힌 뒤 어떻게 되나요?~돌아와요~얼어요~색이 변해요
Bats Find Their Way with Sound
Bats make sounds.|The sounds bounce back.|Bats use them to find bugs.
bat:an animal that flies at night|sound:something you hear|bug:a small insect
What do bats use to find their way?~Sound~A map~A flower|What do these bats look for?~Bugs~Candy~Paper
Bats use sound to find their way and their food.|Their calls are so high that people cannot hear them.|This kind of sound is called ultrasound.|The sound bounces off things and returns to the bat's ears.|Bats know the sound of their own calls.|Scientists record bats with special microphones.
ultrasound:sound too high for people to hear|bounce:to hit something and come back|record:to save a sound
What is sound too high for people called?~Ultrasound~A lullaby~A bell|What does the sound do after it hits something?~It comes back~It freezes~It changes color

발명|S|gps/en/|2019-06-27|How Does GPS Work?|위성 30개 이상, 위성·지상국·수신기 세 부분, 옛날 뱃사람은 별자리로 길을 찾음
길을 알려 주는 GPS
GPS는 내가 어디 있는지 알려 줘요.|하늘 높이 있는 인공위성이 도와줘요.|그래서 길을 쉽게 찾아요.
인공위성:사람이 우주에 띄운 기계|길:걷거나 달리는 곳|지도:땅을 그려 놓은 그림
GPS는 무엇을 알려 주나요?~내가 있는 곳~내 나이~오늘 점심|GPS를 도와주는 것은?~인공위성~연~풍선
옛날 뱃사람은 별자리를 보고 길을 찾았어요.|지금은 별 대신 인공위성을 써요.|지구 위 높은 곳에 길 찾기 위성이 30개 넘게 돌고 있어요.|GPS는 위성, 땅의 기지국, 수신기로 이루어져요.|수신기는 휴대전화나 자동차에도 들어 있어요.|수신기는 위성의 신호를 받아 내가 있는 곳을 알아내요.
별자리:별을 이어 만든 모양|신호:알려 주려고 보내는 표시|수신기:신호를 받는 기계
옛날 뱃사람은 무엇을 보고 길을 찾았나요?~별자리~휴대전화~신호등|길 찾기 위성은 몇 개쯤 돌고 있나요?~30개 넘게~1개~1,000개 넘게
GPS Shows the Way
GPS tells you where you are.|Satellites high in the sky help.|Then it is easy to find the way.
satellite:a machine that circles Earth|way:the road to a place|map:a drawing of land
What does GPS tell you?~Where you are~How old you are~What is for lunch|What helps GPS?~Satellites~Kites~Balloons
Long ago, sailors used the stars to find their way.|Today we use satellites instead of stars.|More than 30 navigation satellites circle high above Earth.|GPS has three parts: satellites, ground stations and receivers.|A phone or a car can have a receiver inside.|The receiver uses signals from satellites to find where you are.
signal:a message sent through the air|receiver:a machine that gets signals|sailor:a person who works on a ship
What did sailors use long ago?~Stars~Phones~Traffic lights|How many navigation satellites are there?~More than 30~Only 1~More than 1,000

우주|S|aurora/en/|2026-07-31|What Is an Aurora?|태양에서 온 입자가 공기의 기체와 만나 빛남, 산소는 초록·빨강, 질소는 파랑·보라, 목성·토성에도 있음
하늘에서 춤추는 빛, 오로라
오로라는 하늘에 생기는 빛이에요.|북극과 남극 가까이에서 잘 보여요.|초록빛이 아름답게 빛나요.
오로라:극지방 하늘의 빛|북극:지구의 가장 북쪽|초록:풀잎의 색
오로라는 어디에 생기나요?~하늘~바다 밑~땅속|오로라가 잘 보이는 곳은?~북극 가까이~사막~지하철
오로라는 태양 때문에 생기는 빛이에요.|태양은 빛과 함께 아주 작은 알갱이도 보내요.|이 알갱이가 지구의 공기와 만나면 빛이 나요.|산소는 초록빛과 빨간빛을 내요.|질소는 파란빛과 보랏빛을 내요.|목성과 토성에서도 오로라가 보여요.
산소:우리가 숨 쉴 때 필요한 기체|질소:공기에 가장 많은 기체|기체:공기처럼 모양이 없는 것
산소가 내는 빛은 무슨 색인가요?~초록색과 빨간색~검은색~회색|오로라가 보이는 다른 행성은?~목성~달~북극곰
Auroras: Lights in the Sky
An aurora is a light in the sky.|You can see it near the North and South Poles.|It can glow green.
aurora:colorful lights in the sky|glow:to shine softly|North Pole:the top of Earth
Where is an aurora?~In the sky~Under the sea~Under the ground|Where can you see it best?~Near the poles~In a desert~On a train
Auroras happen because of the Sun.|The Sun sends out light and tiny particles.|When the particles meet gases in our air, they make light.|Oxygen gives off green and red light.|Nitrogen glows blue and purple.|Jupiter and Saturn have auroras, too.
particle:a very tiny bit|oxygen:a gas we need to breathe|nitrogen:a gas that makes up most of our air
What colors does oxygen make?~Green and red~Black~Gray|Which planet also has auroras?~Jupiter~The Moon~A polar bear

스포츠|K|148974296|2026-10-26|아시안패러게임 한국, 금 29개·종합 5위…목표 초과 달성|금29 은38 동33 총100개, 종합 5위, 18개 전 종목, 탁구 금 12개, 장민호 400m 세계신기록
메달 100개! 아시안패러게임
장애가 있는 선수들이 큰 대회에 나갔어요.|우리나라 선수들은 메달을 100개 땄어요.|모두 힘을 다해 뛰었어요.
선수:운동 경기에 나가는 사람|대회:실력을 겨루는 큰 행사|장애:몸이나 마음에 불편한 점이 있는 것
우리나라 선수들이 딴 메달은 몇 개인가요?~100개~1개~10개|선수들은 어디에 나갔나요?~운동 대회~노래 대회~요리 대회
2026년 10월 일본에서 아시안패러게임이 열렸어요.|장애가 있는 선수들이 실력을 겨루는 대회예요.|우리나라는 18개 종목에 모두 나갔어요.|금메달 29개를 포함해 메달을 모두 100개 땄어요.|탁구에서만 금메달 12개를 얻었어요.|장민호 선수는 400미터 달리기에서 세계 신기록을 세웠어요.
종목:운동 경기의 종류|신기록:지금까지 중 가장 좋은 기록|포함:함께 넣는 것
탁구에서 딴 금메달은 몇 개인가요?~12개~1개~50개|장민호 선수가 세계 신기록을 세운 경기는?~400미터 달리기~수영~스키
100 Medals at the Asian Para Games
Athletes with disabilities joined big games.|Korea's team won 100 medals.|Everyone tried very hard.
athlete:a person who plays sports|medal:a prize for doing well|team:people who work together
How many medals did Korea win?~100~1~10|What did the athletes join?~Sports games~A singing show~A cooking show
The Asian Para Games were held in Japan in October 2026.|Athletes with disabilities compete in these games.|Korea took part in all 18 sports.|The team won 100 medals, and 29 of them were gold.|Table tennis players won 12 gold medals.|Jang Min-ho set a world record in the 400-meter race.
compete:to try to win|world record:the best result ever in the world|disability:a condition that can make some things harder
How many gold medals came from table tennis?~12~1~50|What did Jang Min-ho set a world record in?~The 400-meter race~Swimming~Skiing

과학|O|sand.html|2026-09-23|How does sand form?|바위가 수천~수백만 년 동안 부서짐, 강을 따라 이동, 갈색은 산화철, 하와이 흰 모래는 비늘돔 똥
모래는 어디에서 왔을까요?
모래는 아주 작은 돌이에요.|큰 바위가 조금씩 부서졌어요.|강과 파도가 모래를 만들어요.
모래:아주 작은 돌 알갱이|파도:바다에서 출렁이는 물결|부서지다:작은 조각이 되다
모래는 무엇이 부서진 것인가요?~바위~구름~빵|모래를 만드는 것은?~강과 파도~달빛~종이
모래는 바위가 아주 오래 부서져서 생겨요.|수천 년에서 수백만 년이 걸리기도 해요.|바위 조각은 강을 따라 내려오며 점점 작아져요.|바다에 오면 파도가 더 잘게 부숴요.|많은 모래가 갈색인 까닭은 철 성분 때문이에요.|하와이의 유명한 하얀 모래는 비늘돔이라는 물고기의 똥에서 왔어요.
점점:조금씩 더|철:단단한 쇠붙이|비늘돔:부리처럼 생긴 입을 가진 물고기
하와이의 하얀 모래는 무엇에서 왔나요?~물고기의 똥~눈~설탕|바다에서 모래를 더 잘게 부수는 것은?~파도~갈매기~햇빛
Where Does Sand Come From?
Sand is made of tiny rocks.|Big rocks slowly break apart.|Rivers and waves help make sand.
sand:tiny bits of rock|wave:moving water in the sea|break:to go into pieces
What breaks to make sand?~Rocks~Clouds~Bread|What helps make sand?~Rivers and waves~Moonlight~Paper
Sand forms when rocks break down over a very long time.|It can take thousands or even millions of years.|Rocks get smaller as they travel down rivers.|Ocean waves break them into even smaller bits.|Many beaches are tan because of iron in the sand.|Hawaii's famous white sand comes from the poop of parrotfish.
iron:a strong metal|parrotfish:a colorful fish with a mouth like a beak|travel:to go from place to place
Where does Hawaii's famous white sand come from?~Parrotfish poop~Snow~Sugar|What breaks rocks into smaller bits at sea?~Waves~Seagulls~Sunlight

동물·자연|O|jellyfish.html|2026-09-23|What are jellyfish made of?|몸의 약 95%가 물, 뇌·피·심장이 없음, 세 층, 신경 그물로 냄새와 빛을 느낌
몸이 거의 물인 해파리
해파리는 바다에 살아요.|몸이 거의 다 물이에요.|해파리는 심장이 없어요.
해파리:몸이 말랑한 바다 동물|심장:피를 보내는 몸속 기관|거의:아주 조금만 빼고 모두
해파리의 몸은 거의 무엇인가요?~물~돌~나무|해파리에게 없는 것은?~심장~몸~입
해파리 몸의 약 95퍼센트는 물이에요.|단단한 부분은 약 5퍼센트뿐이에요.|해파리에게는 뇌도, 피도, 심장도 없어요.|몸은 세 겹으로 되어 있어요.|가운데 층은 젤리처럼 말랑하고 두꺼워요.|신경이 그물처럼 퍼져 있어 냄새와 빛을 느껴요.
퍼센트:전체를 100으로 볼 때의 크기|신경:느낌을 전하는 몸속의 길|층:겹겹이 쌓인 것 하나하나
해파리 몸에서 물은 얼마쯤인가요?~95퍼센트~5퍼센트~50퍼센트|해파리는 신경으로 무엇을 느끼나요?~냄새와 빛~숫자~글자
Jellyfish Are Mostly Water
Jellyfish live in the sea.|Their bodies are mostly water.|They do not have hearts.
jellyfish:a soft sea animal|heart:the part that moves blood|mostly:almost all
What is a jellyfish mostly made of?~Water~Stone~Wood|What does a jellyfish not have?~A heart~A body~A mouth
A jellyfish is about 95 percent water.|Only about 5 percent of its body is solid.|It has no brain, no blood and no heart.|Its body has three layers.|The middle layer is thick and feels like jelly.|A net of nerves helps it smell and sense light.
percent:a part out of 100|nerve:a path that carries feelings in the body|layer:one level on top of another
How much of a jellyfish is water?~About 95 percent~About 5 percent~About 50 percent|What can its nerves sense?~Smells and light~Numbers~Letters

문화|K|148977896|2026-12-14|4대궁·종묘·조선왕릉, 사상 첫 연간 관람객 2000만 명 돌파 눈앞|12월 11일까지 1990만 명, 지난해 1781만 명, 외국인 550만 명, 2000만 명 넘을 전망
옛 궁궐에 많은 사람이 왔어요
궁궐은 옛날 임금님이 살던 집이에요.|올해 아주 많은 사람이 구경했어요.|다른 나라 사람도 많이 왔어요.
궁궐:임금이 살던 큰 집|임금:옛날에 나라를 다스린 사람|구경:재미있게 보는 것
궁궐에는 누가 살았나요?~임금님~공룡~로봇|올해 궁궐에는 누가 많이 왔나요?~구경하는 사람~고래~펭귄
서울에는 경복궁과 창덕궁 같은 옛 궁궐이 있어요.|올해 궁궐과 종묘, 조선 왕릉에 많은 사람이 왔어요.|12월 11일까지 찾은 사람은 1,990만 명이에요.|지난해 한 해보다 209만 명이나 많아요.|그중 550만 명은 다른 나라에서 온 사람이에요.|밤에 궁궐을 걷는 행사도 사랑을 받았어요.
종묘:옛 왕들에게 제사를 지내는 곳|왕릉:왕과 왕비의 무덤|행사:여럿이 함께하는 일
12월 11일까지 온 사람은 몇 명인가요?~1,990만 명~19명~199명|서울에 있는 옛 궁궐은?~경복궁~에펠탑~피라미드
Many People Visit Korea's Old Palaces
Kings lived in palaces long ago.|Many people visited Korea's palaces this year.|Many came from other countries, too.
palace:a big home for a king|king:a man who led a country long ago|visit:to go and see
Who lived in the palaces?~Kings~Dinosaurs~Robots|Who came to the palaces this year?~Visitors~Whales~Penguins
Seoul has old palaces, such as Gyeongbokgung and Changdeokgung.|Many people visited the palaces, Jongmyo and royal tombs this year.|By December 11, there were 19.9 million visits.|That is 2.09 million more than in all of last year.|About 5.5 million of the visitors came from other countries.|Night walks at the palaces were popular, too.
royal:about kings and queens|million:1,000 times 1,000|popular:liked by many people
How many visits were there by December 11?~19.9 million~19~199|Which is an old palace in Seoul?~Gyeongbokgung~The Eiffel Tower~A pyramid

우주|N|moon/moon-phases/|2026-12-15|Moon Phases|달빛은 반사된 햇빛, 여덟 모양, 29.5일마다 반복, 보름달은 해 질 때 뜸
달은 왜 모양이 바뀔까요?
달은 날마다 모양이 달라 보여요.|둥근 달도 있고 가느다란 달도 있어요.|달은 햇빛을 받아 빛나요.
달:밤하늘에 뜨는 둥근 천체|모양:겉으로 보이는 생김새|둥글다:공처럼 생기다
달은 무엇을 받아 빛나나요?~햇빛~촛불~번개|날마다 달라 보이는 것은?~달의 모양~달의 이름~달의 맛
달은 스스로 빛을 내지 않아요.|달빛은 달에 부딪혀 돌아온 햇빛이에요.|달이 지구를 도는 동안 빛을 받는 부분이 다르게 보여요.|달 모양은 여덟 단계로 나눠요.|이 모양은 약 29.5일마다 되풀이돼요.|보름달은 해가 질 때 떠올라요.
보름달:아주 둥글게 보이는 달|단계:차례로 나아가는 과정|되풀이:같은 일을 또 하는 것
달 모양은 며칠쯤마다 되풀이되나요?~29.5일~3일~365일|보름달은 언제 떠오르나요?~해가 질 때~점심때~아침 10시
Why Does the Moon Change Shape?
The Moon looks different each day.|Sometimes it is round, and sometimes it is thin.|It shines with light from the Sun.
Moon:the round thing in the night sky|round:shaped like a ball|thin:not wide
What makes the Moon shine?~Light from the Sun~A candle~Lightning|What looks different each day?~The Moon's shape~The Moon's name~The Moon's taste
The Moon does not make its own light.|Moonlight is sunlight that bounces off the Moon.|We see different lit parts as the Moon goes around Earth.|There are eight Moon phases.|The cycle repeats about every 29.5 days.|A full Moon rises at sunset.
phase:one step in a change|cycle:something that happens again and again|sunset:when the Sun goes down
How often does the Moon cycle repeat?~About every 29.5 days~Every 3 days~Every 365 days|When does a full Moon rise?~At sunset~At noon~At ten in the morning

과학|S|seasons/en/|2025-07-29|What Causes the Seasons?|지구의 자전축이 기울어짐, 북반구가 해 쪽이면 여름, 북반구 겨울에 지구가 태양에 가장 가까움
왜 여름과 겨울이 있을까요?
지구는 조금 기울어져 있어요.|햇빛을 많이 받으면 여름이에요.|적게 받으면 겨울이에요.
지구:우리가 사는 행성|여름:더운 계절|겨울:추운 계절
햇빛을 많이 받는 계절은?~여름~겨울~없어요|지구는 어떻게 서 있나요?~조금 기울어져~거꾸로~누워서
지구는 똑바로 서 있지 않고 기울어져 있어요.|기울어진 채로 태양 둘레를 돌아요.|우리가 사는 북쪽이 태양을 향하면 여름이 와요.|반대로 멀어지는 쪽으로 기울면 겨울이 와요.|이때 남쪽 나라는 우리와 계절이 반대예요.|놀랍게도 지구는 우리의 겨울에 태양과 가장 가까워요.
기울다:한쪽으로 비스듬해지다|계절:봄, 여름, 가을, 겨울|반대:서로 아주 다른 쪽
계절이 생기는 까닭은?~지구가 기울어서~달이 커져서~구름이 많아서|지구가 태양과 가장 가까운 때는?~우리의 겨울~우리의 여름~늘 같아요
Why Do We Have Seasons?
Earth is a little tilted.|More sunlight makes summer.|Less sunlight makes winter.
Earth:the planet we live on|summer:the hot season|winter:the cold season
Which season gets more sunlight?~Summer~Winter~None|How does Earth sit?~A little tilted~Upside down~Lying flat
Earth does not stand up straight. It is tilted.|It stays tilted as it goes around the Sun.|When the north leans toward the Sun, the north has summer.|When the north leans away, it has winter.|The south has the opposite season at that time.|Surprisingly, Earth is closest to the Sun during the northern winter.
tilted:leaning to one side|season:spring, summer, fall or winter|opposite:completely different
Why do we have seasons?~Earth is tilted~The Moon grows~There are many clouds|When is Earth closest to the Sun?~In the northern winter~In the northern summer~It never changes

동물·자연|P|seki/learn/nature/bigtrees.htm|2023-10-16|Giant Sequoias|세계에서 가장 큰 나무, 최대 3,400년, 껍질 두께 최대 46cm, 시에라네바다 서쪽
세계에서 가장 큰 나무
자이언트 세쿼이아는 아주 큰 나무예요.|나무껍질은 붉고 두꺼워요.|아주아주 오래 살아요.
나무:땅에 뿌리를 내린 큰 식물|껍질:겉을 싼 단단한 부분|두껍다:속이 꽉 차 두툼하다
자이언트 세쿼이아는 무엇인가요?~나무~물고기~구름|나무껍질은 어떤가요?~붉고 두꺼워요~파랗고 얇아요~투명해요
자이언트 세쿼이아는 세계에서 가장 큰 나무예요.|미국 시에라네바다산맥의 서쪽에서 자라요.|3,400년까지 산 나무도 있어요.|껍질은 두께가 46센티미터나 되기도 해요.|두꺼운 껍질은 불과 열을 막아 줘요.|나이테를 보면 옛날 날씨도 알 수 있어요.
산맥:산이 길게 이어진 곳|두께:얼마나 두꺼운지 잰 크기|나이테:나무 속의 둥근 줄무늬
세쿼이아가 가장 오래 산 나이는?~약 3,400살~약 34살~약 100살|옛날 날씨를 알려 주는 것은?~나이테~나뭇잎 소리~새집
The Biggest Trees in the World
Giant sequoias are very big trees.|Their bark is red and thick.|They live for a very long time.
tree:a tall plant|bark:the outside of a tree|thick:not thin
What is a giant sequoia?~A tree~A fish~A cloud|What is its bark like?~Red and thick~Blue and thin~Clear
Giant sequoias are the largest trees in the world.|They grow on the west side of the Sierra Nevada mountains.|Some have lived for up to 3,400 years.|Their bark can be 18 inches thick.|The thick bark protects them from fire and heat.|Tree rings tell scientists about weather long ago.
protect:to keep safe|tree ring:a circle inside a tree that shows its age|mountain:very high land
How old can giant sequoias get?~Up to 3,400 years~Up to 34 years~Up to 100 years|What tells us about weather long ago?~Tree rings~The sound of leaves~Bird nests

발명|P|edis/learn/historyculture/edison-biography.htm|2015-02-26|Edison Biography|1847년 2월 11일생, 학교는 몇 달만, 어머니에게 배움, 13살에 신문팔이, 은박 축음기, 1879년 12월 전등 공개
호기심 많은 발명가 에디슨
에디슨은 궁금한 것이 많은 아이였어요.|책을 읽으며 스스로 공부했어요.|커서 소리를 담는 기계를 만들었어요.
발명:없던 것을 처음 만드는 일|기계:일을 해 주는 도구|스스로:혼자 힘으로
에디슨은 어떻게 공부했나요?~책을 읽으며~잠을 자며~수영하며|에디슨이 만든 것은?~소리를 담는 기계~큰 배~구름
토머스 에디슨은 1847년에 미국에서 태어났어요.|학교는 몇 달밖에 다니지 못했어요.|어머니에게 읽기와 쓰기, 셈을 배웠어요.|열세 살에는 기차에서 신문과 사탕을 팔았어요.|커서 소리를 녹음하고 다시 듣는 축음기를 만들었어요.|1879년에는 사람들에게 전등 빛을 보여 줬어요.
축음기:소리를 담았다가 들려주는 기계|전등:전기로 켜는 불|셈:수를 세거나 계산하는 일
에디슨에게 읽기를 가르친 사람은?~어머니~임금님~선장|소리를 담았다가 들려주는 기계는?~축음기~냉장고~자전거
Edison, a Curious Inventor
Edison was a very curious child.|He learned a lot by reading.|Later, he made a machine that saves sound.
curious:wanting to know things|machine:a tool that does work|learn:to get to know something new
How did Edison learn a lot?~By reading~By sleeping~By swimming|What did he make?~A machine that saves sound~A big ship~A cloud
Thomas Edison was born in 1847 in Ohio.|He went to school for only a few months.|His mother taught him reading, writing and math.|At thirteen, he sold newspapers and candy.|Later, he made the phonograph, which plays back sound.|In 1879, he showed people his electric lights.
phonograph:an old machine that plays sound|electric:using electricity|inventor:a person who makes new things
Who taught Edison to read?~His mother~A king~A captain|What is the machine that plays back sound?~The phonograph~The fridge~The bicycle

우주|S|comets/en/|2026-07-31|What Is a Comet?|먼지와 얼음 핵은 보통 16km 이하, 태양에 가까워지면 얼음이 기체로, 핼리 혜성 76년, 가장 긴 궤도 25만 년 이상
꼬리가 있는 혜성
혜성은 얼음과 먼지로 된 공이에요.|태양에 가까이 가면 꼬리가 생겨요.|혜성은 태양 둘레를 돌아요.
혜성:꼬리가 생기는 얼음 천체|먼지:아주 작은 가루|꼬리:뒤로 길게 뻗은 부분
혜성은 무엇으로 되어 있나요?~얼음과 먼지~초콜릿~나무|태양에 가까워지면 무엇이 생기나요?~꼬리~날개~다리
혜성의 가운데에는 단단하게 언 핵이 있어요.|핵은 먼지와 얼음이 뭉친 덩어리예요.|크기는 보통 16킬로미터보다 작아요.|태양에 가까워지면 얼음이 기체로 바뀌기 시작해요.|핼리 혜성은 약 76년마다 태양을 한 바퀴 돌아요.|한 바퀴 도는 데 25만 년 넘게 걸리는 혜성도 있어요.
핵:가운데에 있는 중요한 부분|덩어리:뭉쳐서 된 것|바퀴:한 번 빙 도는 것
혜성의 가운데를 무엇이라고 하나요?~핵~뿌리~지붕|핼리 혜성은 몇 년마다 태양을 도나요?~약 76년~약 1년~약 10년
Comets Have Tails
A comet is a ball of ice and dust.|It gets a tail near the Sun.|Comets go around the Sun.
comet:an icy ball in space|dust:very tiny bits|tail:a long part at the back
What is a comet made of?~Ice and dust~Chocolate~Wood|What does it get near the Sun?~A tail~Wings~Legs
At the center of a comet is a frozen core called the nucleus.|It is a ball of dust and ice.|It is usually less than 10 miles across.|Near the Sun, the ice begins to turn into gas.|Halley's comet goes around the Sun about every 76 years.|One comet takes more than 250,000 years for one trip.
nucleus:the center part|frozen:turned into ice|gas:something like air
What is the center of a comet called?~The nucleus~The root~The roof|How often does Halley's comet go around the Sun?~About every 76 years~Every year~Every 10 years

문화|K|148973768|2026-10-19|'2026 한복문화주간'…국중박·경복궁 등 410여곳 체험·할인 행사|10월 19~25일, 9회, 10월 21일 한복의 날, 국내외 410여 곳
한복을 입고 즐긴 한 주
한복은 우리나라의 전통 옷이에요.|10월에 한복 축제가 열렸어요.|사람들이 고운 한복을 입었어요.
한복:우리나라의 전통 옷|축제:모두 모여 즐기는 날|곱다:아름답고 예쁘다
한복은 무엇인가요?~옷~음식~악기|10월에 열린 것은?~한복 축제~눈싸움~바다 수영
10월 21일은 '한복의 날'이에요.|2026년에는 10월 19일부터 25일까지 한복문화주간이 열렸어요.|올해로 아홉 번째 행사였어요.|국립중앙박물관과 경복궁 등 410곳이 넘는 곳이 함께했어요.|전시와 체험, 공연이 준비됐어요.|옛 한복의 아름다움을 새롭게 살린 패션쇼도 마련됐어요.
전시:물건을 늘어놓고 보여 주는 것|체험:직접 해 보는 것|패션쇼:옷을 입고 보여 주는 행사
한복의 날은 언제인가요?~10월 21일~3월 1일~12월 25일|한복문화주간에 함께한 곳은 몇 곳인가요?~410곳 넘게~4곳~10곳
A Week to Enjoy Hanbok
Hanbok is Korea's traditional clothing.|There was a hanbok festival in October.|People wore pretty hanbok.
hanbok:traditional Korean clothes|festival:a happy time with many people|wear:to have clothes on
What is hanbok?~Clothes~Food~A drum|What was held in October?~A hanbok festival~A snowball fight~A sea swim
October 21 is Hanbok Day.|In 2026, Hanbok Culture Week ran from October 19 to 25.|It was the ninth year of the event.|More than 410 places joined, including Gyeongbokgung Palace.|There were exhibits, activities and shows.|A fashion show gave old hanbok styles a new look.
traditional:done the same way for a long time|exhibit:things shown for people to see|fashion:styles of clothes
When is Hanbok Day?~October 21~March 1~December 25|How many places joined?~More than 410~4~10

과학|O|oceandepth.html|2026-09-23|How deep is the ocean?|평균 약 3,682m, 챌린저 해연 약 10,935m, 서태평양 마리아나 해구 남쪽 끝, HMS 챌린저호에서 이름
바다는 얼마나 깊을까요?
바다는 아주 깊어요.|가장 깊은 곳은 태평양에 있어요.|그곳의 이름은 챌린저 해연이에요.
깊다:위에서 바닥까지 멀다|태평양:세계에서 가장 큰 바다|바닥:가장 아래쪽
가장 깊은 곳은 어느 바다에 있나요?~태평양~수영장~호수|가장 깊은 곳의 이름은?~챌린저 해연~한라산~한강
바다의 평균 깊이는 약 3,682미터예요.|바다에서 가장 깊은 곳은 챌린저 해연이에요.|깊이가 약 10,935미터나 돼요.|서태평양의 마리아나 해구 남쪽 끝에 있어요.|해구는 바다 밑에 길고 깊게 파인 곳이에요.|챌린저라는 이름은 이곳의 깊이를 처음 잰 배에서 왔어요.
평균:여럿을 고르게 한 값|해구:바다 밑의 길고 깊은 골짜기|해연:해구에서도 특히 깊은 곳
챌린저 해연의 깊이는 얼마쯤인가요?~10,935미터~100미터~1,000미터|챌린저라는 이름은 어디에서 왔나요?~배~물고기~과자
How Deep Is the Ocean?
The ocean is very deep.|The deepest place is in the Pacific Ocean.|It is called Challenger Deep.
deep:going far down|ocean:a very big sea|place:a spot or an area
Which ocean has the deepest place?~The Pacific~A pool~A lake|What is the deepest place called?~Challenger Deep~Big Hill~Long River
The ocean is about 3,682 meters deep on average.|The deepest part is called Challenger Deep.|It is about 10,935 meters deep.|It is at the southern end of the Mariana Trench in the western Pacific.|A trench is a long, deep valley under the sea.|The name comes from the ship whose crew first measured it.
average:a middle number for many things|trench:a long, deep valley|measure:to find out how big something is
How deep is Challenger Deep?~About 10,935 meters~About 100 meters~About 1,000 meters|Where does its name come from?~A ship~A fish~A cookie

동물·자연|O|horseshoe-crab.html|2026-09-23|Are horseshoe crabs really crabs?|게보다 거미·전갈에 가까움, 공룡보다 2억 년 이상 먼저, 꼬리로 방향 잡고 몸을 뒤집음, 새와 거북이 알을 먹음
공룡보다 먼저 산 투구게
투구게는 바다에 살아요.|공룡보다 먼저 지구에 살았어요.|이름은 게지만 거미와 더 가까워요.
투구게:단단한 껍데기를 쓴 바다 동물|공룡:아주 옛날에 산 동물|거미:다리가 여덟 개인 동물
투구게는 무엇보다 먼저 살았나요?~공룡~로봇~비행기|투구게와 더 가까운 동물은?~거미~강아지~토끼
투구게는 이름과 달리 진짜 게가 아니에요.|거미나 전갈과 더 가까운 동물이에요.|공룡보다 2억 년 넘게 먼저 나타났어요.|그래서 '살아 있는 화석'이라고 불러요.|긴 꼬리로 방향을 잡고, 뒤집힌 몸도 바로 세워요.|투구게의 알은 많은 새와 바다거북의 먹이가 돼요.
화석:옛 생물의 흔적이 남은 돌|방향:어느 쪽을 향하는지|먹이:동물이 먹는 것
투구게의 별명은 무엇인가요?~살아 있는 화석~하늘의 별~숲의 왕|투구게는 꼬리로 무엇을 하나요?~몸을 바로 세워요~노래를 불러요~집을 지어요
Older Than Dinosaurs: Horseshoe Crabs
Horseshoe crabs live in the sea.|They were here before the dinosaurs.|They are closer to spiders than to crabs.
dinosaur:an animal from long, long ago|spider:an animal with eight legs|before:earlier than
What did horseshoe crabs come before?~Dinosaurs~Robots~Airplanes|Which animal are they closer to?~Spiders~Dogs~Rabbits
Horseshoe crabs are not really crabs.|They are closer to spiders and scorpions.|They came more than 200 million years before the dinosaurs.|That is why people call them living fossils.|They use their long tails to steer and to flip themselves over.|Many birds and sea turtles eat their eggs.
fossil:a trace of an old living thing in rock|steer:to choose which way to go|scorpion:an animal with claws and a curved tail
What do people call them?~Living fossils~Stars of the sky~Kings of the forest|What do they do with their tails?~Flip over~Sing~Build houses

발명|S|satellite/en/|2026-07-31|What Is a Satellite?|행성·별 둘레를 도는 것, 지구와 달은 자연 위성, 인공위성은 사진·날씨·TV·전화·GPS에 쓰임
지구를 도는 인공위성
인공위성은 지구 둘레를 돌아요.|사람이 우주로 보낸 기계예요.|하늘에서 지구 사진을 찍어요.
인공위성:사람이 우주에 띄운 기계|우주:지구 밖의 아주 넓은 곳|사진:모습을 담은 그림
인공위성은 무엇의 둘레를 도나요?~지구~학교~나무|인공위성은 하늘에서 무엇을 하나요?~사진을 찍어요~밥을 먹어요~잠을 자요
다른 천체의 둘레를 도는 것을 위성이라고 해요.|달은 지구를 돌기 때문에 지구의 위성이에요.|달처럼 자연에 있는 것은 자연 위성이에요.|사람이 만들어 우주로 보낸 것은 인공위성이에요.|날씨를 알아보는 데 도움을 주는 위성도 있어요.|텔레비전과 전화 신호를 전해 주는 위성도 있어요.
위성:행성 둘레를 도는 천체|자연:사람이 만들지 않은 것|신호:알려 주려고 보내는 표시
지구의 자연 위성은?~달~태양~구름|사람이 만들어 우주로 보낸 위성은?~인공위성~보름달~별똥별
Satellites Go Around Earth
Satellites go around Earth.|People made them and sent them to space.|They take pictures of Earth.
satellite:something that circles a planet|space:the big area beyond Earth|picture:a photo
What do these satellites go around?~Earth~A school~A tree|What do they take?~Pictures~Lunch~Naps
A satellite is something that circles a planet or a star.|The Moon circles Earth, so it is a satellite.|The Moon is a natural satellite.|Machines that people send up are man-made satellites.|Some help us learn about the weather.|Others carry TV and phone signals.
natural:not made by people|weather:sun, rain, wind or snow|signal:a message sent through the air
Which is Earth's natural satellite?~The Moon~The Sun~A cloud|What do some man-made satellites carry?~TV and phone signals~Apples~Trains

스포츠|P|people/jackie-robinson.htm|2023-01-30|Jackie Robinson|1919년 1월 31일생, 학교 첫 4종목 선수, 1947년 4월 15일 다저스 1루수로 출전, 근대 메이저리그 첫 흑인 선수, 10년, 1962년 명예의 전당
용기 있는 야구 선수, 재키 로빈슨
재키 로빈슨은 야구 선수예요.|네 가지 운동을 잘했어요.|용기를 내어 새로운 길을 열었어요.
야구:공을 치고 달리는 운동|용기:겁내지 않는 마음|선수:운동 경기에 나가는 사람
재키 로빈슨은 무슨 선수인가요?~야구~스키~양궁|재키 로빈슨은 몇 가지 운동을 잘했나요?~네 가지~한 가지~백 가지
재키 로빈슨은 1919년에 미국에서 태어났어요.|학교에서 네 가지 운동의 선수로 뛰었어요.|그때 메이저리그에는 흑인 선수가 뛰지 못했어요.|1947년 4월 15일, 로빈슨은 다저스의 1루수로 경기에 나갔어요.|근대 메이저리그에서 뛴 첫 흑인 선수가 된 거예요.|10년 동안 뛰었고 1962년에 야구 명예의 전당에 올랐어요.
메이저리그:미국의 가장 큰 프로야구 대회|1루수:첫 번째 베이스를 지키는 선수|명예의 전당:훌륭한 사람을 기리는 곳
로빈슨이 다저스에서 맡은 자리는?~1루수~심판~골키퍼|로빈슨이 명예의 전당에 오른 해는?~1962년~2022년~1862년
Jackie Robinson, a Brave Player
Jackie Robinson was a baseball player.|He was good at four sports.|He was brave and opened a new door.
baseball:a game with a bat and a ball|brave:not giving up when you are scared|player:a person in a game
What sport did Jackie Robinson play?~Baseball~Skiing~Archery|How many sports was he good at?~Four~One~One hundred
Jackie Robinson was born in Georgia in 1919.|He played four sports at his school.|At that time, Black players could not play in the major leagues.|On April 15, 1947, he played first base for the Dodgers.|He became the first African American player in modern Major League Baseball.|He played for 10 years and joined the Hall of Fame in 1962.
first base:the first place a runner must reach|Hall of Fame:a place that honors great people|modern:of recent times
Where did he play for the Dodgers?~First base~In goal~On skis|When did he join the Hall of Fame?~1962~2022~1862

과학|S|leap-year/en/|2020-02-21|What Is a Leap Year?|평년 365일, 윤년 366일, 약 4년마다 2월 29일, 지구 공전은 약 365일 6시간
2월이 하루 더 긴 해, 윤년
한 해는 보통 365일이에요.|어떤 해는 하루가 더 있어요.|그해에는 2월 29일이 있어요.
한 해:1월부터 12월까지|하루:아침부터 다음 아침까지|윤년:하루가 더 있는 해
한 해는 보통 며칠인가요?~365일~10일~100일|하루 더 있는 해에 생기는 날은?~2월 29일~5월 40일~1월 0일
지구가 태양을 한 바퀴 도는 데 약 365일 6시간이 걸려요.|그런데 달력의 한 해는 보통 365일이에요.|그러면 해마다 약 6시간이 남아요.|남은 6시간이 네 번 모이면 하루가 돼요.|그래서 약 4년마다 2월에 하루를 더해요.|하루가 많은 366일짜리 해를 윤년이라고 해요.
달력:날짜를 적어 놓은 것|바퀴:한 번 빙 도는 것|더하다:합쳐서 많게 하다
윤년은 며칠인가요?~366일~360일~400일|윤년에 하루를 더하는 달은?~2월~8월~12월
Leap Year: One Extra Day
Most years have 365 days.|Some years have one more day.|Then we have February 29.
year:from January to December|extra:one more|leap year:a year with one more day
How many days are in most years?~365~10~100|What day comes in a leap year?~February 29~May 40~January 0
Earth takes about 365 days and 6 hours to go around the Sun.|But most calendar years have only 365 days.|So about 6 hours are left over each year.|Four times 6 hours makes one full day.|That is why we add a day to February about every four years.|A year with 366 days is called a leap year.
calendar:a chart of days and months|left over:still there after the rest is used|add:to put more in
How many days are in a leap year?~366~360~400|Which month gets the extra day?~February~August~December

우주|N|mars/facts/|2026-07-10|Mars: Facts|태양에서 넷째, 지구 절반 크기, 철이 녹슬어 붉음, 하루 24.6시간, 1년 687일, 탐사차를 보낸 유일한 행성
붉은 행성, 화성
화성은 붉은색 행성이에요.|지구보다 작고 추워요.|로봇 차가 화성을 살펴봐요.
화성:붉게 보이는 행성|로봇:사람 대신 일하는 기계|춥다:온도가 낮다
화성은 무슨 색으로 보이나요?~붉은색~초록색~흰색|화성을 살펴보는 것은?~로봇 차~고양이~잠수함
화성은 태양에서 네 번째로 가까운 행성이에요.|크기는 지구의 절반쯤이에요.|땅에 있는 철이 녹슬어서 붉게 보여요.|화성의 하루는 약 24.6시간으로 지구와 비슷해요.|한 해는 지구의 687일과 같아요.|아주 오랜 옛날에는 물이 많고 더 따뜻했다는 증거가 있어요.
절반:둘로 똑같이 나눈 하나|녹슬다:쇠가 붉게 변하다|증거:사실임을 알려 주는 것
화성이 붉은 까닭은?~철이 녹슬어서~꽃이 많아서~불이 나서|화성의 한 해는 지구의 며칠인가요?~687일~24일~100일
Mars, the Red Planet
Mars is a red planet.|It is smaller and colder than Earth.|Robot cars explore Mars.
Mars:a planet that looks red|robot:a machine that works for people|explore:to look around a new place
What color is Mars?~Red~Green~White|What explores Mars?~Robot cars~Cats~Submarines
Mars is the fourth planet from the Sun.|It is about half the size of Earth.|It looks red because iron in the dirt rusts.|A day on Mars is about 24.6 hours, almost like ours.|A year there is as long as 687 Earth days.|There are signs that Mars was wetter and warmer long ago.
half:one of two equal parts|rust:to turn red like old iron|sign:something that shows a fact
Why is Mars red?~Its iron rusts~It has flowers~It is on fire|How long is a year on Mars?~687 Earth days~24 Earth days~100 Earth days

문화|P|stli/learn/historyculture/statue-statistics.htm|2024-12-30|Statue Statistics|구리판 두께 3/32인치(동전 2개, 약 2.4mm), 바람에 최대 3인치, 횃불 6인치 흔들림, 횃불은 1986년 교체, 1886년 봉헌, 남동쪽을 봄
바람에 흔들리는 자유의 여신상
자유의 여신상은 미국에 있어요.|손에 횃불을 들고 있어요.|바람이 세면 조금 흔들려요.
횃불:손에 드는 큰 불|흔들리다:이쪽저쪽으로 움직이다|미국:뉴욕이 있는 나라
자유의 여신상이 손에 든 것은?~횃불~우산~축구공|바람이 세면 어떻게 되나요?~조금 흔들려요~노래해요~작아져요
자유의 여신상은 1886년부터 뉴욕 바다에 서 있어요.|겉은 얇은 구리판으로 되어 있어요.|구리판 두께는 동전 두 개를 겹친 만큼이에요.|바람이 세게 불면 몸이 약 8센티미터까지 흔들려요.|높이 든 횃불은 약 15센티미터까지 움직여요.|지금 횃불은 1986년에 새로 단 것이에요.
구리:붉은빛이 나는 쇠붙이|두께:얼마나 두꺼운지 잰 크기|겹치다:위에 포개다
자유의 여신상의 겉은 무엇으로 되어 있나요?~구리판~종이~유리|지금 횃불은 언제 새로 달았나요?~1986년~1786년~2020년
The Statue of Liberty Moves in the Wind
The Statue of Liberty is in the USA.|She holds a torch.|She moves a little in strong wind.
statue:a big figure made of metal or stone|torch:a light you hold up|wind:moving air
What does the statue hold?~A torch~An umbrella~A soccer ball|What happens in strong wind?~She moves a little~She sings~She gets small
The Statue of Liberty has stood in New York since 1886.|Her outside is made of thin copper sheets.|The copper is as thick as two pennies put together.|In the wind, the statue can move up to 3 inches.|The torch can move up to 6 inches.|The torch we see today was put up in 1986.
copper:a reddish metal|sheet:a flat, thin piece|penny:a small US coin
What is the outside of the statue made of?~Copper~Paper~Glass|When was today's torch put up?~1986~1786~2020

동물·자연|O|biolum.html|2026-09-23|What is bioluminescence?|몸속 화학 반응으로 빛을 냄, 반딧불이, 세균부터 상어까지, 경고·먹이 유인·소통에 씀
반짝반짝 빛나는 동물들
스스로 빛을 내는 동물이 있어요.|반딧불이는 몸에서 빛이 나요.|바닷속에도 빛나는 동물이 많아요.
반딧불이:몸에서 빛이 나는 곤충|빛:밝게 비추는 것|스스로:혼자 힘으로
몸에서 빛이 나는 곤충은?~반딧불이~개미~나비|빛나는 동물은 또 어디에 많나요?~바닷속~냉장고~필통
어떤 생물은 몸속에서 스스로 빛을 만들어요.|몸속에서 일어나는 화학 반응으로 빛이 생겨요.|땅에서는 반딧불이가 이런 빛을 내요.|바다에서는 작은 세균부터 상어까지 빛을 내는 종류가 있어요.|빛으로 적을 놀라게 하거나 먹이를 불러요.|같은 종류끼리 이야기할 때도 빛을 써요.
생물:살아 있는 것|화학 반응:물질이 다른 것으로 바뀌는 일|세균:눈에 보이지 않는 아주 작은 생물
빛은 몸속의 무엇으로 생기나요?~화학 반응~건전지~촛불|동물이 빛을 쓰는 까닭은?~먹이를 부르려고~책을 읽으려고~옷을 말리려고
Animals That Glow
Some animals make their own light.|Fireflies glow.|Many sea animals glow, too.
firefly:an insect that glows|glow:to shine softly|own:belonging to oneself
Which insect glows?~A firefly~An ant~A butterfly|Where else do glowing animals live?~In the sea~In a fridge~In a pencil case
Some living things make light inside their bodies.|The light comes from chemical reactions.|On land, fireflies make this kind of light.|In the sea, some bacteria and even some sharks can glow.|They use light to warn enemies or to find food.|They also use it to talk to their own kind.
chemical reaction:when things change into something new|bacteria:living things too small to see|warn:to tell about danger
Where does the light come from?~Chemical reactions~Batteries~Candles|Why do animals use light?~To find food~To read books~To dry clothes
`;
const level = (s, w, q, n) => ({
  s: s.split('|'), w: w.split('|').map(x => x.split(':')),
  // 정답 자리는 글마다 바꿉니다.
  q: q.split('|').map((x, i) => { const [ask, ...o] = x.split('~'), a = (n + i * 2) % 3; const [right] = o.splice(0, 1); o.splice(a, 0, right); return { q: ask, o, a }; })
});
export const DRAFTS31 = RAW.trim().split(/\n\s*\n/).map((block, n) => {
  const x = block.split('\n'), [topic, from, path, date, title, facts] = x[0].split('|'), [source, license, base] = FROM[from];
  const lang = i => ({ title: x[i], B: level(x[i + 1], x[i + 2], x[i + 3], n), C: level(x[i + 4], x[i + 5], x[i + 6], n + 1) });
  return { topic, source, license, url: base + path, date, original: { title, body: `[확인용 사실 메모입니다. 원문 페이지를 열어 대조하세요.]\n${facts}` }, ko: lang(1), en: lang(8) };
});
