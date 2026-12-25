// 글과 책은 이 파일에서 고칩니다. 게시 전에 꼭 직접 확인하세요.
// sample: true 인 글은 화면에 "연습용 예시"로 표시됩니다.
window.CONTENT = {
  lessons: [
    { id: 'ko1', lang: 'ko', sample: true, title: '펭귄은 새일까요?', titleEn: 'Is a penguin a bird?',
      levels: {
        easy: ['펭귄은 새예요.', '하지만 하늘을 날지 못해요.', '대신 바다에서 헤엄을 잘 쳐요.'],
        normal: ['펭귄은 새이지만 하늘을 날지 못합니다.', '그 대신 날개를 지느러미처럼 사용해 바다에서 빠르게 헤엄칩니다.', '빽빽한 깃털은 차가운 물에서 몸을 따뜻하게 지켜 줍니다.'] },
      words: { '헤엄': ['물속에서 팔다리나 지느러미로 나아가는 것', '물고기가 헤엄을 쳐요.', 'swimming'], '깃털': ['새의 몸을 덮고 있는 털', '바닥에 깃털이 떨어져 있어요.', 'feather'] },
      quiz: [
        { q: '펭귄은 무엇일까요?', options: ['새', '물고기', '곤충'], qEn: 'What is a penguin?', optionsEn: ['A bird', 'A fish', 'An insect'], answer: 0 },
        { q: '펭귄이 잘하는 것은?', options: ['하늘 날기', '헤엄치기', '나무 타기'], qEn: 'What is a penguin good at?', optionsEn: ['Flying', 'Swimming', 'Climbing trees'], answer: 1 },
        { q: '몸을 따뜻하게 해 주는 것은?', options: ['비늘', '깃털', '껍데기'], qEn: 'What keeps it warm?', optionsEn: ['Scales', 'Feathers', 'A shell'], answer: 1 }] },
    { id: 'en1', lang: 'en', sample: true, title: 'Busy Bees',
      levels: {
        easy: ['Bees are small.', 'They visit many flowers.', 'Honey bees make honey.'],
        normal: ['Bees are small insects with an important job.', 'When they visit flowers, they carry pollen from one flower to another.', 'This helps many plants make fruit and seeds.'] },
      words: { flowers: ['꽃들', 'I see red flowers.', 'the colorful parts of plants'], honey: ['꿀', 'Honey is sweet.', 'sweet food made by bees'], insects: ['곤충들', 'Ants are insects.', 'small animals with six legs'], pollen: ['꽃가루', 'Bees carry pollen.', 'fine powder in flowers'], seeds: ['씨앗들', 'We plant seeds.', 'new plants grow from them'] },
      quiz: [
        { q: 'What do bees visit?', options: ['Flowers', 'Rocks', 'Clouds'], answer: 0 },
        { q: 'What do honey bees make?', options: ['Milk', 'Honey', 'Bread'], answer: 1 },
        { q: 'A bee is an ___.', options: ['fish', 'insect', 'bird'], answer: 1 }] }
  ],
  // 새 책: { title, author, publisher, date: '2026-12-01', grade: '1-2' | '3-4' | '5-6', tag, intro, question, cover: '/kids/파일이름.jpg' }
  books: [],
  typing: {
    ko: { word: ['공룡', '로봇', '공주', '바다', '학교', '하늘', '친구', '사과'], line: ['펭귄은 새예요.', '오늘도 즐겁게 읽어요.', '나는 책을 좋아해요.'] },
    en: { word: ['dino', 'robot', 'princess', 'sea', 'school', 'sky', 'friend', 'apple'], line: ['Bees are small.', 'I like reading books.', 'The sky is blue.'] }
  }
};
