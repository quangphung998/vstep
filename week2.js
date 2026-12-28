// Tuần 2: hiện tại tiếp diễn, hiện tại hoàn thành, từ loại
(() => {
Object.assign(SKILL_META, {
  present_cont: { label: 'Hiện tại tiếp diễn', tip: 'am/is/are + V-ing; dấu hiệu: now, at the moment, Look!', essence: 'Việc đang diễn ra hoặc chỉ tạm thời quanh lúc nói.' },
  present_perfect: { label: 'Hiện tại hoàn thành', tip: 'have/has + V3; since + mốc, for + khoảng.', essence: 'Việc trong quá khứ còn liên quan đến hiện tại, không nói rõ thời điểm đã qua.' },
  word_forms: { label: 'Từ loại', tip: 'Nhìn từ đứng trước và sau chỗ trống để biết cần loại từ nào.', essence: 'Vị trí trong câu quyết định loại từ.' }
});
const Q = a => a.map(([q, options, answer, skill, explain]) => ({ q, options, answer, skill, explain }));
const lesson = (n, title, essence, form, memory, output, quiz) => ({
  id: n, shortTitle: 'Ngày ' + n, title: `Ngày ${n}: ${title}`, subtitle: 'Tuần 2: học bài, làm quiz, rồi viết và nói 10 phút.',
  rules: [{ title: 'Bản chất', content: essence }, { title: 'Công thức', content: form }, { title: 'Cách nhớ', content: memory }, { title: 'Viết và nói 10 phút', content: output }],
  quiz: Q(quiz)
});

COURSE_DATA.days.push(
 lesson(8, 'Hiện tại tiếp diễn', 'Một đoạn phim <b>đang chạy</b>: việc đang xảy ra hoặc tạm thời.', 'S + <b>am/is/are + V-ing</b>. Phủ định thêm <i>not</i>; câu hỏi đảo am/is/are lên đầu.', 'Đủ cặp “<b>be + ing</b>”, thiếu một là sai. <i>run → running, make → making</i>.', 'Viết 4 câu tả việc đang diễn ra quanh bạn, rồi đọc to.', [
  ['Look! The baby ______.', ['sleeps', 'is sleeping', 'sleep', 'slept'], 1, 'present_cont', 'Look! báo hiệu việc đang xảy ra.'],
  ['We ______ for the exam at the moment.', ['are studying', 'study', 'studies', 'is studying'], 0, 'present_cont', 'at the moment; we đi với are.'],
  ['She is ______ a letter now.', ['write', 'writes', 'writing', 'wrote'], 2, 'present_cont', 'Sau is dùng V-ing.'],
  ['______ you waiting for the bus?', ['Do', 'Is', 'Are', 'Have'], 2, 'present_cont', 'you đi với are.'],
  ['He ______ working today.', ["don't", "isn't", "doesn't", "aren't"], 1, 'present_cont', 'He + isn’t + V-ing.']]),
 lesson(9, 'Phân biệt hiện tại đơn và tiếp diễn', 'Đơn là <b>thói quen, sự thật</b>. Tiếp diễn là <b>đang hoặc tạm thời</b>.', '<i>I work</i> (thường xuyên) / <i>I am working</i> (lúc này). Động từ chỉ trạng thái (<i>know, like, want, need</i>) thường không chia tiếp diễn.', 'Hỏi: “lúc nào cũng vậy” hay “lúc này”?', 'Viết 2 cặp câu: việc bạn thường làm và việc đang làm.', [
  ['I usually ______ to work, but today I am taking a bus.', ['am driving', 'drive', 'drives', 'drove'], 1, 'present_cont', 'usually → hiện tại đơn.'],
  ['I ______ the answer now.', ['am knowing', 'knows', 'know', 'knowing'], 2, 'present_cont', 'know là động từ trạng thái.'],
  ['Please be quiet. The patients ______.', ['rest', 'are resting', 'rests', 'rested'], 1, 'present_cont', 'Đang xảy ra lúc nói.'],
  ['Water ______ at 100 degrees Celsius.', ['is boiling', 'boil', 'boils', 'boiling'], 2, 'tenses_prep', 'Sự thật; water không đếm được → boils.'],
  ['She ______ with her aunt this week.', ['stays', 'is staying', 'stay', 'has stay'], 1, 'present_cont', 'this week: tạm thời.']]),
 lesson(10, 'Hiện tại hoàn thành: trải nghiệm và việc vừa xong', 'Một <b>cây cầu</b> nối quá khứ với hiện tại.', 'S + <b>have/has + V3</b>. Đi với <i>ever, never, just, already, yet</i>.', 'He, she, it dùng <b>has</b>. <i>yet</i> đứng cuối câu hỏi và câu phủ định.', 'Trả lời và đọc to: Have you ever visited Da Nang?', [
  ['I ______ never eaten sushi.', ['has', 'have', 'am', 'did'], 1, 'present_perfect', 'I + have + V3.'],
  ['She has just ______ her homework.', ['finish', 'finishing', 'finished', 'finishes'], 2, 'present_perfect', 'has + V3.'],
  ['Have you ever ______ to Hue?', ['been', 'be', 'being', 'was'], 0, 'present_perfect', 'have been to: đã từng đến.'],
  ['He has not called me ______.', ['already', 'yet', 'ever', 'ago'], 1, 'present_perfect', 'Phủ định, cuối câu → yet.'],
  ['My brother ______ already left.', ['have', 'is', 'has', 'was'], 2, 'present_perfect', 'My brother → has.']]),
 lesson(11, 'since, for và so với quá khứ đơn', 'Còn kéo dài đến nay thì dùng hoàn thành. Đã xong ở một thời điểm rõ thì dùng quá khứ đơn.', '<b>since</b> + mốc (<i>2020, Monday</i>); <b>for</b> + khoảng (<i>two years</i>).', 'since = <b>từ</b> lúc nào; for = <b>được</b> bao lâu. Thấy <i>yesterday, ago</i> → quá khứ đơn.', 'Viết 3 câu: I have ... for/since ...', [
  ['I have lived here ______ 2020.', ['for', 'since', 'in', 'from'], 1, 'present_perfect', '2020 là mốc.'],
  ['They have worked together ______ five years.', ['since', 'during', 'for', 'ago'], 2, 'present_perfect', 'five years là khoảng.'],
  ['I ______ him yesterday.', ['have seen', 'saw', 'see', 'has seen'], 1, 'tenses_prep', 'yesterday → quá khứ đơn.'],
  ['We ______ each other since school.', ['know', 'knew', 'have known', 'are knowing'], 2, 'present_perfect', 'Kéo dài đến nay.'],
  ['She moved to Hanoi two years ______.', ['ago', 'for', 'since', 'before'], 0, 'tenses_prep', 'ago đi với quá khứ đơn.']]),
 lesson(12, 'Từ loại', '<b>Vị trí</b> quyết định loại từ.', 'mạo từ + <b>tính từ</b> + danh từ; be + <b>tính từ</b>; động từ + <b>trạng từ</b>.', 'Đuôi -tion, -ment: danh từ. -ful, -ive: tính từ. -ly: thường là trạng từ.', 'Chọn 3 từ hôm nay, mỗi từ đặt một câu.', [
  ['He drives very ______.', ['careful', 'carefully', 'care', 'careless'], 1, 'word_forms', 'Bổ nghĩa động từ drives.'],
  ['It was a ______ trip.', ['wonder', 'wonderfully', 'wonderful', 'wondering'], 2, 'word_forms', 'Trước danh từ cần tính từ.'],
  ['We need your ______ today.', ['decide', 'decision', 'decisive', 'decisively'], 1, 'word_forms', 'Sau your cần danh từ.'],
  ['The nurses are very ______.', ['help', 'helpfully', 'helpful', 'helps'], 2, 'word_forms', 'Sau be cần tính từ.'],
  ['You should ______ your English.', ['improvement', 'improve', 'improved', 'improving'], 1, 'word_forms', 'Sau should là động từ nguyên mẫu.']]),
 lesson(13, 'Kiểm tra tuần 2', 'Tự làm, không xem lại bài. Câu đoán thì bấm <b>Mình đoán</b>.', 'Ôn cả ba: tiếp diễn, hoàn thành, từ loại.', 'Tìm <b>dấu hiệu thời gian</b> trước, chọn dạng động từ sau.', 'Viết thư ngắn 60 từ kể bạn đang làm gì dạo này.', [
  ['Listen! Someone ______ at the door.', ['knocks', 'is knocking', 'has knock', 'knock'], 1, 'present_cont', 'Listen!'],
  ['I ______ my keys. I cannot open the door.', ['lose', 'am losing', 'have lost', 'loses'], 2, 'present_perfect', 'Hậu quả còn ở hiện tại.'],
  ['She has been a doctor ______ 2018.', ['since', 'for', 'ago', 'during'], 0, 'present_perfect', 'Mốc thời gian.'],
  ['He speaks English ______.', ['fluent', 'fluency', 'fluently', 'more fluent'], 2, 'word_forms', 'Bổ nghĩa speaks.'],
  ['This month I ______ at a new hospital.', ['work', 'am working', 'works', 'worked'], 1, 'present_cont', 'Tạm thời.'],
  ['We ______ that film last week.', ['have watched', 'watch', 'watched', 'are watching'], 2, 'tenses_prep', 'last week.'],
  ['The ______ of the new library was expensive.', ['construct', 'construction', 'constructive', 'constructed'], 1, 'word_forms', 'Sau the, trước of: danh từ.'],
  ['______ she finished the report yet?', ['Has', 'Have', 'Is', 'Does'], 0, 'present_perfect', 'she → Has.'],
  ['I ______ a cup of coffee right now.', ['want', 'am wanting', 'wants', 'have want'], 0, 'present_cont', 'want không chia tiếp diễn.'],
  ['The exam was ______ difficult.', ['surprise', 'surprising', 'surprisingly', 'surprised'], 2, 'word_forms', 'Bổ nghĩa tính từ.']])
);
Object.assign(DAY_QUIZ_SKILLS, { 8: ['present_cont'], 9: ['present_cont', 'tenses_prep'], 10: ['present_perfect'], 11: ['present_perfect', 'tenses_prep'], 12: ['word_forms'], 13: ['present_cont', 'present_perfect', 'word_forms'] });
for (const d of COURSE_DATA.days) if (d.id > 7) LOCAL_FALLBACK_POOL.push(...d.quiz);

// day|word|ipa|pos|nghĩa|ví dụ
`8|wait|/weɪt/|v|chờ|Please wait here.
8|wear|/weər/|v|mặc, đeo|I wear a white coat.
8|carry|/ˈkær.i/|v|mang, xách|Can you carry this bag?
8|currently|/ˈkʌr.ənt.li/|adv|hiện tại|She is currently busy.
8|quiet|/ˈkwaɪ.ət/|adj|yên lặng|The library is quiet.
8|suitcase|/ˈsuːt.keɪs/|n|va-li|He is carrying a heavy suitcase.
8|queue|/kjuː/|n|hàng chờ|People are standing in a long queue.
8|uniform|/ˈjuː.nɪ.fɔːm/|n|đồng phục|She is wearing a blue uniform today.
8|loud|/laʊd/|adj|ồn ào, to tiếng|The music next door is too loud.
8|interrupt|/ˌɪn.təˈrʌpt/|v|làm gián đoạn|Please do not interrupt the speaker.
9|usually|/ˈjuː.ʒu.ə.li/|adv|thường|I usually get up early.
9|temporary|/ˈtem.pər.ər.i/|adj|tạm thời|This is a temporary job.
9|borrow|/ˈbɒr.əʊ/|v|mượn|May I borrow your pen?
9|need|/niːd/|v|cần|I need more time.
9|believe|/bɪˈliːv/|v|tin|I believe you.
9|rarely|/ˈreə.li/|adv|hiếm khi|She rarely drinks coffee at night.
9|seldom|/ˈsel.dəm/|adv|ít khi|We seldom eat fast food.
9|permanent|/ˈpɜː.mə.nənt/|adj|lâu dài, cố định|He is looking for a permanent job.
9|prefer|/prɪˈfɜːr/|v|thích hơn|I prefer tea to coffee.
9|understand|/ˌʌn.dəˈstænd/|v|hiểu|Do you understand this rule?
10|already|/ɔːlˈred.i/|adv|đã rồi|We have already eaten.
10|recently|/ˈriː.sənt.li/|adv|gần đây|I have recently moved.
10|abroad|/əˈbrɔːd/|adv|ở nước ngoài|Have you ever studied abroad?
10|visit|/ˈvɪz.ɪt/|v|thăm|I want to visit Hue.
10|finish|/ˈfɪn.ɪʃ/|v|hoàn thành|I must finish this today.
10|journey|/ˈdʒɜː.ni/|n|hành trình|It was the longest journey of my life.
10|accomplish|/əˈkʌm.plɪʃ/|v|đạt được, hoàn tất|We have accomplished our main goal.
10|award|/əˈwɔːd/|n|giải thưởng|She has won a teaching award.
10|discover|/dɪˈskʌv.ər/|v|khám phá|Scientists have discovered a new plant.
10|ever|/ˈev.ər/|adv|đã từng|Have you ever seen snow?
11|since|/sɪns/|prep|từ (mốc)|I have been here since Monday.
11|during|/ˈdʒʊə.rɪŋ/|prep|trong suốt|He slept during the film.
11|ago|/əˈɡəʊ/|adv|cách đây|I left an hour ago.
11|move|/muːv/|v|chuyển|They will move next month.
11|company|/ˈkʌm.pə.ni/|n|công ty|She works for a big company.
11|duration|/djʊəˈreɪ.ʃən/|n|khoảng thời gian|The duration of the test is two hours.
11|decade|/ˈdek.eɪd/|n|thập kỷ|The city has changed over the past decade.
11|career|/kəˈrɪər/|n|sự nghiệp|He started his career as a doctor.
11|relocate|/ˌriː.ləʊˈkeɪt/|v|chuyển chỗ ở/làm việc|The office will relocate next year.
11|branch|/brɑːntʃ/|n|chi nhánh|They opened a new branch in Hanoi.
12|decision|/dɪˈsɪʒ.ən/|n|quyết định|It was a hard decision.
12|careful|/ˈkeə.fəl/|adj|cẩn thận|Be careful on the road.
12|helpful|/ˈhelp.fəl/|adj|hữu ích|The advice was helpful.
12|fluently|/ˈfluː.ənt.li/|adv|trôi chảy|She speaks fluently.
12|success|/səkˈses/|n|thành công|The plan was a success.
12|creative|/kriˈeɪ.tɪv/|adj|sáng tạo|She has many creative ideas.
12|attractive|/əˈtræk.tɪv/|adj|hấp dẫn, thu hút|The park looks very attractive in spring.
12|dangerous|/ˈdeɪn.dʒər.əs/|adj|nguy hiểm|Driving too fast is dangerous.
12|carelessly|/ˈkeə.ləs.li/|adv|bất cẩn|He drove carelessly in the rain.
12|development|/dɪˈvel.əp.mənt/|n|sự phát triển|Education is key to personal development.`.split('\n').forEach((line, i) => {
  const [day, word, ipa, pos, meaning, example] = line.split('|');
  // Preserve IDs 41-65 for original 25 words; use 201+ for newly added words
  const existingMap = {
    wait: 41, wear: 42, carry: 43, currently: 44, quiet: 45,
    usually: 46, temporary: 47, borrow: 48, need: 49, believe: 50,
    already: 51, recently: 52, abroad: 53, visit: 54, finish: 55,
    since: 56, during: 57, ago: 58, move: 59, company: 60,
    decision: 61, careful: 62, helpful: 63, fluently: 64, success: 65
  };
  const id = existingMap[word] || (201 + i);
  COURSE_DATA.vocab.push({ id, day: Number(day), topic: 'Tuần 2', word, ipa, pos, meaning, example, note: '' });
});
})();
