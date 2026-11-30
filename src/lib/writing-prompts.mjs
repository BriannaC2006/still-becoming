// Prompts are questions for the author, never inferred answers or personal feelings.
export function reflectionQuestions({title,body='',lang='zh'}) {
  const en=lang==='en';
  const questions=[en
    ? `What changed in “${title}”, and what observable difference could it make for someone using the work?`
    : `「${title}」里，哪个变化最值得讲述？它对使用者产生了什么可观察的区别？`];
  if(/选择|取舍|方案|决策|choice|decision|trade.?off/i.test(body))questions.push(en
    ? 'Were there alternatives you actually considered? Which constraint shaped the choice, and would you choose differently now?'
    : '有没有实际比较过的其他方案？哪项约束影响了选择？现在回看，会不会做不同的决定？');
  if(/验证|测试|证据|test|verif|evidence/i.test(body))questions.push(en
    ? 'What does the evidence establish, and what remains untested? Which observation would change your conclusion?'
    : '现有验证能说明什么，又不能说明什么？还需要哪种观察，才足以改变你的判断？');
  if(/问题|困难|限制|失败|未解决|problem|fail|limit|constraint/i.test(body))questions.push(en
    ? 'Was there a difficulty, failed attempt, or limitation worth telling? What happened, and which part is still unresolved?'
    : '有没有值得记下的困难、失败尝试或限制？当时具体发生了什么，哪些部分至今没有解决？');
  questions.push(en
    ? 'Did this stage change your understanding of the project? If so, describe the moment in your own words; an unresolved question is welcome too.'
    : '这段过程有没有改变你对项目的理解？如果有，请用自己的话写下那个具体时刻；没有结论也可以留下问题。');
  return questions;
}
