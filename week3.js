// Tuần 3: bị động, mệnh đề quan hệ, so sánh, điều kiện, động từ khuyết thiếu
(() => {
Object.assign(SKILL_META, {
  passive_voice: { label: 'Câu bị động', tip: 'be + V3/ed (chia be theo thì); chú ý by + người làm.', essence: 'Nhấn mạnh việc bị tác động hoặc kết quả hơn là ai làm.' },
  relative_clauses: { label: 'Mệnh đề quan hệ', tip: 'who (người), which (vật), whose (sở hữu), where (nơi chốn).', essence: 'Nối 2 câu để giải thích rõ hơn cho danh từ đứng trước.' },
  comparatives: { label: 'Cấu trúc so sánh', tip: 'tính từ ngắn + -er / the -est; tính từ dài: more / the most.', essence: 'So sánh 2 đối tượng (hơn/bằng) hoặc 1 trong cả nhóm (nhất).' },
  modals_vstep: { label: 'Động từ khuyết thiếu', tip: 'Sau modal luôn là V nguyên mẫu (không to, không thêm -s/-ed).', essence: 'Diễn đạt lời khuyên, nghĩa vụ, khả năng hoặc sự cho phép.' }
});

const Q = a => a.map(([q, options, answer, skill, explain]) => ({ q, options, answer, skill, explain }));
const lesson = (n, title, essence, form, memory, output, quiz) => ({
  id: n,
  shortTitle: 'Ngày ' + n,
  title: `Ngày ${n}: ${title}`,
  subtitle: 'Tuần 3: nắm chắc cấu trúc ăn điểm B1 VSTEP, làm quiz, rồi viết & nói 10 phút.',
  rules: [
    { title: 'Bản chất', content: essence },
    { title: 'Công thức', content: form },
    { title: 'Cách nhớ', content: memory },
    { title: 'Viết và nói 10 phút', content: output }
  ],
  quiz: Q(quiz)
});

COURSE_DATA.days.push(
  lesson(
    14,
    'Câu bị động (Passive Voice)',
    'Dùng khi muốn nhấn mạnh <b>sự việc / vật chịu tác động</b> hơn là người thực hiện.',
    'Hiện tại đơn: <b>am/is/are + V3/ed</b> • Quá khứ đơn: <b>was/were + V3/ed</b> • Modal: <b>can/must/should + be + V3/ed</b>.',
    'Luôn phải có đủ cặp <b>be + V3/ed</b>. Thấy <i>by</i> hoặc chủ ngữ là vật không tự làm được → nghĩ ngay đến bị động.',
    'Viết 4 câu bị động về công việc / trường học của bạn (ví dụ: Reports are sent every Friday), rồi đọc to.',
    [
      ['English ______ in many countries around the world.', ['speaks', 'is spoken', 'spoke', 'speaking'], 1, 'passive_voice', 'English không tự nói được → bị động hiện tại đơn: is spoken.'],
      ['This bridge ______ in 1998.', ['built', 'was built', 'is built', 'has built'], 1, 'passive_voice', 'Mốc 1998 (quá khứ đơn) + bị động → was built.'],
      ['The homework must ______ before Friday.', ['finish', 'finished', 'be finished', 'been finished'], 2, 'passive_voice', 'Sau modal (must) ở bị động: be + V3 → be finished.'],
      ['Many trees ______ in the park yesterday.', ['were planted', 'planted', 'are planted', 'was planted'], 0, 'passive_voice', 'Many trees (số nhiều) + yesterday → were planted.'],
      ['My phone ______ repaired right now.', ['is', 'is being', 'was', 'be'], 1, 'passive_voice', 'right now + bị động → is being repaired.']
    ]
  ),
  lesson(
    15,
    'Mệnh đề quan hệ (Relative Clauses)',
    'Dùng để <b>nối hai câu ngắn</b> thành câu dài mạch lạc hơn — rất ăn điểm trong Writing & Speaking B1.',
    '<b>who</b> (chỉ người) • <b>which</b> (chỉ vật) • <b>that</b> (người/vật) • <b>whose + N</b> (sở hữu) • <b>where</b> (nơi chốn).',
    'Nhìn ngay <b>danh từ phía trước</b>: người → who, vật → which, trước có danh từ + sau là danh từ sở hữu → whose.',
    'Viết 3 câu giới thiệu 1 người bạn, 1 món đồ, và 1 địa điểm yêu thích dùng who / which / where.',
    [
      ['The woman ______ lives next door is a nurse.', ['which', 'who', 'where', 'whose'], 1, 'relative_clauses', 'The woman là người, đóng vai trò chủ ngữ → who.'],
      ['This is the book ______ I bought yesterday.', ['who', 'where', 'which', 'whose'], 2, 'relative_clauses', 'the book là vật → which.'],
      ['That is the café ______ we first met.', ['where', 'which', 'who', 'whose'], 0, 'relative_clauses', 'the café là nơi chốn (= at which) → where.'],
      ['I know a student ______ father works at a hospital.', ['who', 'whose', 'which', 'that'], 1, 'relative_clauses', 'Sở hữu (bố của bạn sinh viên đó) → whose.'],
      ['The movie ______ we watched last night was exciting.', ['where', 'whose', 'that', 'who'], 2, 'relative_clauses', 'the movie là vật → dùng that (hoặc which).']
    ]
  ),
  lesson(
    16,
    'So sánh hơn, so sánh nhất và ngang bằng',
    'Dùng để <b>đối chiếu</b> hai hoặc nhiều lựa chọn — xuất hiện rất nhiều trong Speaking Part 2 & Writing Task 2.',
    'Ngắn: <b>adj-er + than</b> / <b>the adj-est</b> • Dài: <b>more + adj + than</b> / <b>the most + adj</b> • Ngang bằng: <b>as + adj + as</b>.',
    'Bất quy tắc hay ra thi: <i>good → better → the best</i>; <i>bad → worse → the worst</i>; <i>far → farther/further</i>.',
    'So sánh việc học online và học trên lớp bằng 3 câu (1 hơn, 1 nhất, 1 as...as).',
    [
      ['Traveling by train is ______ than driving in heavy traffic.', ['safe', 'safer', 'the safest', 'more safe'], 1, 'comparatives', 'Tính từ ngắn (safe) + than → safer.'],
      ['This is ______ restaurant in our city.', ['better', 'good', 'the best', 'best'], 2, 'comparatives', 'So sánh nhất trong cả thành phố → the best.'],
      ['Today is not as ______ as yesterday.', ['cold', 'colder', 'coldest', 'more cold'], 0, 'comparatives', 'Cấu trúc as + tính từ nguyên gốc + as → cold.'],
      ['English is ______ interesting than I thought.', ['most', 'more', 'very', 'much'], 1, 'comparatives', 'interesting là tính từ dài + than → more interesting.'],
      ['Her exam score was ______ than mine.', ['badder', 'bad', 'worse', 'the worst'], 2, 'comparatives', 'So sánh hơn của bad là worse.']
    ]
  ),
  lesson(
    17,
    'Câu điều kiện loại 1 và loại 2',
    'Loại 1: <b>có thật, dễ xảy ra</b>. Loại 2: <b>giả định trái với hiện tại</b> (mơ ước / lời khuyên).',
    'Loại 1: <b>If + S + V(hiện tại), S + will + V</b> • Loại 2: <b>If + S + V(quá khứ / were), S + would + V</b>.',
    'Nhớ cặp đôi: hiện tại đi với <b>will</b>, quá khứ đi với <b>would</b>. Trong loại 2, <i>be</i> thường dùng <b>were</b> cho mọi ngôi.',
    'Viết 2 câu loại 1 (kế hoạch cuối tuần) và 2 câu loại 2 (If I had more free time, I would...).',
    [
      ['If it rains tomorrow, we ______ at home.', ['stay', 'will stay', 'would stay', 'stayed'], 1, 'cond1', 'Mệnh đề If hiện tại đơn (rains) → loại 1: will stay.'],
      ['If I ______ more money, I would travel around Japan.', ['have', 'will have', 'had', 'has'], 2, 'cond1', 'Vế sau có would travel → loại 2: had.'],
      ['If I ______ you, I would study earlier for VSTEP.', ['am', 'were', 'will be', 'be'], 1, 'cond1', 'Lời khuyên giả định loại 2: If I were you.'],
      ['She will pass the exam if she ______ hard.', ['studies', 'study', 'studied', 'will study'], 0, 'cond1', 'Vế sau có will → mệnh đề If dùng hiện tại đơn (studies).'],
      ['Unless you ______ now, you will miss the bus.', ['leave', 'left', 'will leave', "don't leave"], 0, 'cond1', 'Unless = If not → động từ khẳng định ở hiện tại đơn: leave.']
    ]
  ),
  lesson(
    18,
    'Động từ khuyết thiếu (Modal Verbs)',
    'Thể hiện <b>lời khuyên, nghĩa vụ, khả năng</b> và mức độ chắc chắn trong câu.',
    'S + <b>must / have to / should / might / can / could</b> + <b>V nguyên mẫu</b>.',
    '<b>mustn’t</b> = cấm làm; <b>don’t have to</b> = không bắt buộc (hai nghĩa rất khác nhau, hay bẫy trong Reading!).',
    'Viết 4 quy tắc hoặc lời khuyên cho người sắp thi B1 VSTEP dùng should, must, don’t have to, can.',
    [
      ['You ______ wear a helmet when riding a motorbike.', ['must', 'might', 'could', 'would'], 0, 'modals_vstep', 'Quy định bắt buộc → must.'],
      ['Tomorrow is Sunday, so I ______ wake up early.', ["mustn't", "don't have to", 'should', 'cannot'], 1, 'modals_vstep', 'Không cần thiết / không bắt buộc → don’t have to.'],
      ['You ______ smoke in the hospital. It is forbidden.', ["don't have to", "mustn't", 'might not', 'should'], 1, 'modals_vstep', 'Bị cấm (forbidden) → mustn’t.'],
      ['It looks cloudy. It ______ rain later this afternoon.', ['might', 'must', 'should', 'has to'], 0, 'modals_vstep', 'Phỏng đoán khả năng xảy ra → might.'],
      ['Students should ______ more time practicing listening.', ['to spend', 'spending', 'spend', 'spent'], 2, 'modals_vstep', 'Sau should là động từ nguyên mẫu không to: spend.']
    ]
  ),
  lesson(
    19,
    'Kiểm tra tuần 3',
    'Tự làm 10 câu tổng hợp không xem lại bài. Gặp câu phân vân hãy bấm <b>Mình đoán</b> để AI phân tích.',
    'Ôn tổng hợp: bị động, mệnh đề quan hệ, so sánh, điều kiện, động từ khuyết thiếu.',
    'Đọc lướt toàn câu trước khi chọn đáp án: xác định <b>loại câu</b> (bị động? điều kiện? so sánh?) rồi mới soi dạng động từ.',
    'Viết một đoạn văn 80–100 từ trả lời: "What is the best way to learn English?" (cố gắng dùng 1 câu so sánh, 1 câu bị động, 1 câu should).',
    [
      ['This laptop ______ in Korea two years ago.', ['made', 'is made', 'was made', 'has made'], 2, 'passive_voice', 'two years ago + bị động → was made.'],
      ['Do you know the man ______ car is parked outside?', ['who', 'which', 'whose', 'where'], 2, 'relative_clauses', 'Sở hữu (xe của người đàn ông) → whose.'],
      ['Learning online is ______ convenient than commuting every day.', ['more', 'most', 'as', 'very'], 0, 'comparatives', 'Tính từ dài + than → more convenient.'],
      ['If he ______ harder, he would get a higher score.', ['studies', 'studied', 'will study', 'study'], 1, 'cond1', 'Vế sau có would get → điều kiện loại 2: studied.'],
      ['Visitors ______ take photos inside the museum. It is not allowed.', ["don't have to", "mustn't", 'should', 'might'], 1, 'modals_vstep', 'not allowed (bị cấm) → mustn’t.'],
      ['The town ______ I grew up is very peaceful.', ['which', 'who', 'where', 'whose'], 2, 'relative_clauses', 'the town là nơi chốn → where.'],
      ['All applications must ______ by May 20.', ['submit', 'be submitted', 'submitted', 'submitting'], 1, 'passive_voice', 'Sau must ở câu bị động → be submitted.'],
      ['That was ______ film I have ever seen.', ['the most boring', 'more boring', 'most boring', 'boringer'], 0, 'comparatives', 'have ever seen → so sánh nhất: the most boring.'],
      ['If we miss the train, we ______ a taxi.', ['take', 'would take', 'will take', 'took'], 2, 'cond1', 'Điều kiện loại 1 → will take.'],
      ['She ______ come to the meeting, but she is not sure yet.', ['must', 'might', 'has to', 'should'], 1, 'modals_vstep', 'not sure yet (chưa chắc) → might.']
    ]
  )
);

Object.assign(DAY_QUIZ_SKILLS, {
  14: ['passive_voice'],
  15: ['relative_clauses'],
  16: ['comparatives'],
  17: ['cond1'],
  18: ['modals_vstep'],
  19: ['passive_voice', 'relative_clauses', 'comparatives', 'cond1', 'modals_vstep']
});

for (const d of COURSE_DATA.days) {
  if (d.id >= 14) LOCAL_FALLBACK_POOL.push(...d.quiz);
}

// day|word|ipa|pos|nghĩa|ví dụ
`14|deliver|/dɪˈlɪv.ər/|v|giao hàng|The package was delivered yesterday.
14|repair|/rɪˈpeər/|v|sửa chữa|My bike needs to be repaired.
14|produce|/prəˈdʒuːs/|v|sản xuất|Coffee is produced in Vietnam.
14|invite|/ɪnˈvaɪt/|v|mời|We were invited to the wedding.
14|publish|/ˈpʌb.lɪʃ/|v|xuất bản|The article was published online.
14|construct|/kənˈstrʌkt/|v|xây dựng|A new library is being constructed downtown.
14|recycle|/ˌriːˈsaɪ.kəl/|v|tái chế|Plastic bottles should be recycled.
14|export|/ɪkˈspɔːt/|v|xuất khẩu|Rice is exported to many countries.
14|inspect|/ɪnˈspekt/|v|kiểm tra, thanh tra|The bridge is inspected every year.
14|announce|/əˈnaʊns/|v|thông báo|The winners were announced yesterday.
15|neighbor|/ˈneɪ.bər/|n|hàng xóm|My neighbor is very friendly.
15|colleague|/ˈkɒl.iːɡ/|n|đồng nghiệp|He is the colleague who helped me.
15|recommend|/ˌrek.əˈmend/|v|giới thiệu, khuyên dùng|Can you recommend a good book?
15|location|/ləʊˈkeɪ.ʃən/|n|địa điểm|The hotel is in a great location.
15|device|/dɪˈvaɪs/|n|thiết bị|This device is easy to use.
15|landlord|/ˈlænd.lɔːd/|n|chủ nhà|The landlord who owns this house is kind.
15|architect|/ˈɑː.kɪ.tekt/|n|kiến trúc sư|That is the architect who designed the museum.
15|gadget|/ˈɡædʒ.ɪt/|n|đồ công nghệ nhỏ|It is a useful gadget which saves time.
15|venue|/ˈven.juː/|n|địa điểm tổ chức|This is the venue where we held the party.
15|resident|/ˈrez.ɪ.dənt/|n|cư dân|The residents who live here love the park.
16|convenient|/kənˈviː.ni.ənt/|adj|tiện lợi|Online learning is very convenient.
16|affordable|/əˈfɔː.də.bəl/|adj|giá phải chăng|They offer affordable courses.
16|crowded|/ˈkraʊ.dɪd/|adj|đông đúc|The bus is crowded in the morning.
16|efficient|/ɪˈfɪʃ.ənt/|adj|hiệu quả|This method is more efficient.
16|compare|/kəmˈpeər/|v|so sánh|Compare the two options carefully.
16|spacious|/ˈspeɪ.ʃəs/|adj|rộng rãi|This apartment is more spacious than mine.
16|modern|/ˈmɒd.ən/|adj|hiện đại|The new campus is very modern.
16|pollution|/pəˈluː.ʃən/|n|sự ô nhiễm|Air pollution is worse in big cities.
16|traffic|/ˈtræf.ɪk/|n|giao thông|Traffic is heavier on Monday mornings.
16|reliable|/rɪˈlaɪ.ə.bəl/|adj|đáng tin cậy|Trains are more reliable than buses.
17|opportunity|/ˌɒp.əˈtʃuː.nə.ti/|n|cơ hội|It is a great opportunity to learn.
17|unless|/ənˈles/|conj|trừ khi|Unless you try, you will not know.
17|achieve|/əˈtʃiːv/|v|đạt được|She worked hard to achieve her goal.
17|confident|/ˈkɒn.fɪ.dənt/|adj|tự tin|Feel confident when you speak.
17|environment|/ɪnˈvaɪ.rən.mənt/|n|môi trường|We must protect the environment.
17|scholarship|/ˈskɒl.ə.ʃɪp/|n|học bổng|If I study well, I will get a scholarship.
17|challenge|/ˈtʃæl.ɪndʒ/|n|thử thách|Learning a language is an exciting challenge.
17|solution|/səˈluː.ʃən/|n|giải pháp|We need a simple solution to this problem.
17|consequence|/ˈkɒn.sɪ.kwəns/|n|hậu quả|Every action has a consequence.
17|protect|/prəˈtekt/|v|bảo vệ|If we plant trees, we will protect nature.
18|forbidden|/fəˈbɪd.ən/|adj|bị cấm|Parking here is forbidden.
18|necessary|/ˈnes.ə.sər.i/|adj|cần thiết|Sleep is necessary for good health.
18|permission|/pəˈmɪʃ.ən/|n|sự cho phép|You need permission to enter.
18|manage|/ˈmæn.ɪdʒ/|v|xoay xở, quản lý|I can manage my time well.
18|advice|/ədˈvaɪs/|n|lời khuyên|Thank you for your useful advice.
18|regulation|/ˌreɡ.jʊˈleɪ.ʃən/|n|quy định|Students must follow school regulations.
18|optional|/ˈɒp.ʃən.əl/|adj|không bắt buộc, tự chọn|This afternoon class is optional.
18|allow|/əˈlaʊ/|v|cho phép|Phones are not allowed in the exam room.
18|suggest|/səˈdʒest/|v|đề xuất, gợi ý|I suggest studying 30 minutes every day.
18|responsibility|/rɪˌspɒn.səˈbɪl.ə.ti/|n|trách nhiệm|It is our responsibility to keep it clean.`.split('\n').forEach((line, i) => {
  const [day, word, ipa, pos, meaning, example] = line.split('|');
  // Preserve IDs 70-94 for original 25 words; use 301+ for newly added words
  const existingMap = {
    deliver: 70, repair: 71, produce: 72, invite: 73, publish: 74,
    neighbor: 75, colleague: 76, recommend: 77, location: 78, device: 79,
    convenient: 80, affordable: 81, crowded: 82, efficient: 83, compare: 84,
    opportunity: 85, unless: 86, achieve: 87, confident: 88, environment: 89,
    forbidden: 90, necessary: 91, permission: 92, manage: 93, advice: 94
  };
  const id = existingMap[word] || (301 + i);
  COURSE_DATA.vocab.push({ id, day: Number(day), topic: 'Tuần 3', word, ipa, pos, meaning, example, note: '' });
});
})();
