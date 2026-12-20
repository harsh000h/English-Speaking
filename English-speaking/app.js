const lessonCatalog = typeof module !== 'undefined' && module.exports ? require('./lessons').speakingLessons : speakingLessons;
function lessonTurn(lesson, index) {
  const turn = lesson?.turns[index];
  return turn ? { prompt: turn[0], hint: turn[1], example: turn[2] } : null;
}
const questionBank = {
  daily: ['What did you do today?', 'What do you usually do in the morning?', 'What are your plans for tomorrow?'],
  travel: ['Where would you like to travel, and why?', 'How would you ask for directions?', 'What would you say when checking into a hotel?'],
  interview: ['Please tell me about yourself.', 'What is one of your strengths?', 'Describe a challenge you overcame.'],
  work: ['What do you do at work or school?', 'How would you explain a recent project?', 'What makes a good team?'],
  free: ['What do you enjoy doing?', 'Tell me more about something you learned recently.', 'What would you like to try next?']
};
const levelQuestions = {
  Beginner: {
    daily: 'What did you eat today?', travel: 'Where do you want to go?',
    interview: 'What are you good at?', work: 'What do you study or do at work?', free: 'What do you like doing?'
  },
  Advanced: {
    daily: 'How have your daily habits changed over time?', travel: 'How would you handle a cancelled flight?',
    interview: 'Describe a decision you made with limited information.',
    work: 'How do you prioritize competing deadlines?', free: 'What opinion have you changed recently, and why?'
  }
};
const vocabulary = {
  daily: [
    ['routine', 'Something you do regularly', 'My morning routine starts at seven.'],
    ['prepare', 'To get ready', 'I prepare lunch before work.'],
    ['relax', 'To rest and feel calm', 'I relax by listening to music.']
  ],
  travel: [
    ['destination', 'The place you are going to', 'Our destination is the station.'],
    ['departure', 'The act or time of leaving', 'The departure is at nine.'],
    ['reservation', 'An arrangement to keep a place for you', 'I have a reservation at the hotel.']
  ],
  interview: [
    ['strength', 'A skill or quality you do well', 'My strength is working with a team.'],
    ['experience', 'Knowledge gained by doing something', 'I have experience helping customers.'],
    ['achievement', 'Something important you have accomplished', 'Finishing the course was an achievement.']
  ],
  work: [
    ['deadline', 'The latest time to finish something', 'We meet the deadline on Friday.'],
    ['colleague', 'A person you work with', 'I asked a colleague for help.'],
    ['priority', 'Something that needs attention first', 'Finishing the report is my priority.']
  ],
  free: [
    ['curious', 'Wanting to know or learn more', 'I am curious about science.'],
    ['enjoy', 'To take pleasure in something', 'I enjoy reading in the evening.'],
    ['describe', 'To say what something is like', 'Can you describe your favourite place?']
  ]
};
const levelExtras = {
  Beginner: {
    daily: ['What time do you wake up?', 'What do you like to eat?'],
    travel: ['How do you get to the station?', 'Where is your hotel?'],
    interview: ['What is your name and what do you do?', 'What job would you like?'],
    work: ['Who do you work or study with?', 'What do you do first in the morning?'],
    free: ['What is your favourite hobby?', 'What do you do on weekends?']
  },
  Advanced: {
    daily: ['How do you balance work and rest?', 'What habit would you change, and why?'],
    travel: ['How would you plan a trip on a tight budget?', 'What makes a journey memorable?'],
    interview: ['How have you responded to critical feedback?', 'How would you explain a career change?'],
    work: ['How would you resolve a disagreement on a team?', 'Describe how you would evaluate a project.'],
    free: ['How has technology changed your hobbies?', 'What are the benefits of learning a new skill?']
  }
};
function buildDailyPlan(level, topic, day) {
  const selected = Object.hasOwn(questionBank, topic) ? topic : 'daily';
  const prompts = questionBank[selected];
  const index = Math.abs(Number(day.replace(/-/g, '')) || 0) % prompts.length;
  const levelPrompts = levelQuestions[level]?.[selected]
    ? [levelQuestions[level][selected], ...levelExtras[level][selected]] : prompts;
  return {
    topic: selected,
    question: levelPrompts[index],
    words: vocabulary[selected]
  };
}
function weekDays(today) {
  const days = [];
  const date = new Date(today + 'T12:00:00');
  for (let i = 6; i >= 0; i--) {
    const d = new Date(date);
    d.setDate(d.getDate() - i);
    days.push([d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'));
  }
  return days;
}
function correctionExample(answer) {
  const corrected = practicePhrase(answer);
  return corrected !== answer ? corrected : '';
}
function gentleFeedback(answer) {
  const rules = [
    [/\bI am agree\b/i, 'Try “I agree” instead of “I am agree.”'],
    [/\bI go\b(?=[^.!?]*\byesterday\b)/i, 'For yesterday, try “I went” instead of “I go.”'],
    [/\b(he|she) go\b/i, 'In the present simple, use “he goes” or “she goes.”'],
    [/\b(he|she) have\b/i, 'In the present simple, use “he has” or “she has.”'],
    [/\bdiscuss about\b/i, 'Try “discuss the topic” without “about.”'],
    [/\bI am (go|come|work)\b/i, 'Use the -ing form for an action happening now, such as “I am working.”'],
    [/\b(he|she) is (work|go|come)\b/i, 'For an action happening now, try “she is working” or “he is going.”'],
    [/\bmore better\b/i, 'Use “better” on its own. It already expresses a comparison.'],
    [/\bpeople is\b/i, 'Use “people are” because “people” is plural.'],
    [/\bI have (\d+|one|two|three) years old\b/i, 'Use “I am” when you talk about your age.']
  ];
  const match = rules.find(([pattern]) => pattern.test(answer));
  if (match) return 'Good effort. ' + match[1];
  if (answer.trim().split(/\s+/).length < 5) return 'Thank you for sharing. Try adding a reason or one more detail.';
  return 'Thank you for sharing. Try saying your answer again with a little pause between ideas.';
}
function practicePhrase(answer) {
  return answer
    .replace(/\bI am agree\b/gi, 'I agree')
    .replace(/\bI go\b(?=[^.!?]*\byesterday\b)/gi, 'I went')
    .replace(/\b(he|she) go\b/gi, '$1 goes')
    .replace(/\b(he|she) have\b/gi, '$1 has')
    .replace(/\bI am (go|come|work)\b/gi, (_, verb) => 'I am ' + (verb.toLowerCase() === 'come' ? 'coming' : verb.toLowerCase() + 'ing'))
    .replace(/\b(he|she) is (work|go|come)\b/gi, (_, person, verb) => person + ' is ' + (verb.toLowerCase() === 'come' ? 'coming' : verb.toLowerCase() + 'ing'))
    .replace(/\bmore better\b/gi, 'better')
    .replace(/\b(people) is\b/gi, (_, people) => people + ' are')
    .replace(/\bI have ((?:\d+|one|two|three) years old)\b/gi, 'I am $1')
    .replace(/\bdiscuss about\b/gi, 'discuss');
}
function guidedFollowup(answer, topic) {
  if (answer.trim().split(/\s+/).length < 5) return 'Could you tell me a little more about that?';
  return {
    daily: 'What did you enjoy most about that?',
    travel: 'What would you do next on your trip?',
    interview: 'Could you give me a specific example?',
    work: 'How did that help your team?',
    free: 'What makes that interesting to you?'
  }[topic] || 'Could you give me an example?';
}
if (typeof module !== 'undefined' && module.exports) module.exports = { lessonCatalog, lessonTurn, questionBank, levelQuestions, vocabulary, buildDailyPlan, weekDays, correctionExample, gentleFeedback, practicePhrase, guidedFollowup };

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  function scrollToElement(element, block = 'center') {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ block, behavior: reduced ? 'auto' : 'smooth' });
  }
  const key = 'english-speaking-mobile-v1';
  const defaults = () => ({ turns: 0, repeats: 0, days: [], daily: {}, phrases: [], level: 'Intermediate', voice: '', rate: '0.9', topic: 'daily', confidence: true, plan: { day: '', steps: [] }, reviewed: [], completedLessons: [] });
  function dayKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }
  let data = defaults();
  try {
    const stored = JSON.parse(localStorage.getItem(key) || '{}');
    if (!localStorage.getItem(key)) {
      const old = JSON.parse(localStorage.getItem('englishSpeakingProgress') || '{}');
      if (Number.isSafeInteger(old.speaking) && old.speaking >= 0) data.turns = old.speaking;
      if (Number.isSafeInteger(old.repeats) && old.repeats >= 0) data.repeats = old.repeats;
    }
    if (stored && typeof stored === 'object') {
      for (const name of ['turns', 'repeats']) if (Number.isSafeInteger(stored[name]) && stored[name] >= 0) data[name] = stored[name];
      for (const name of ['days', 'phrases']) if (Array.isArray(stored[name])) data[name] = stored[name].filter(x => typeof x === 'string').slice(0, 200);
      if (stored.daily && typeof stored.daily === 'object') {
        for (const [day, count] of Object.entries(stored.daily).slice(-200)) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isSafeInteger(count) && count >= 0) data.daily[day] = count;
        }
      }
      if (['Beginner', 'Intermediate', 'Advanced'].includes(stored.level)) data.level = stored.level;
      if (typeof stored.voice === 'string') data.voice = stored.voice;
      if (['0.75', '0.9', '1.05'].includes(stored.rate)) data.rate = stored.rate;
      if (Object.hasOwn(questionBank, stored.topic)) data.topic = stored.topic;
      if (typeof stored.confidence === 'boolean') data.confidence = stored.confidence;
      if (stored.plan && typeof stored.plan.day === 'string' && Array.isArray(stored.plan.steps)) {
        data.plan = { day: stored.plan.day, steps: stored.plan.steps.filter(s => ['listen', 'speak', 'words', 'repeat'].includes(s)) };
      }
      if (Array.isArray(stored.reviewed)) data.reviewed = stored.reviewed.filter(w => typeof w === 'string').slice(-200);
      if (Array.isArray(stored.completedLessons)) {
        data.completedLessons = [...new Set(stored.completedLessons.filter(id => lessonCatalog.some(lesson => lesson.id === id)))];
      }
    }
  } catch {}
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; }
  }
  function ensurePlan() {
    if (data.plan.day !== dayKey()) data.plan = { day: dayKey(), steps: [] };
  }
  function completeStep(step) {
    ensurePlan();
    if (!data.plan.steps.includes(step)) data.plan.steps.push(step);
    persist();
    renderPlan();
  }
  function renderPlan() {
    ensurePlan();
    $('planSummary').textContent = data.plan.steps.length + ' of 4 activities completed · ' + data.level;
    $('planMeter').value = data.plan.steps.length;
    document.querySelectorAll('[data-step]').forEach(button => {
      button.classList.toggle('done', data.plan.steps.includes(button.dataset.step));
      button.setAttribute('aria-label', button.textContent.trim() + (data.plan.steps.includes(button.dataset.step) ? ', completed' : ''));
    });
  }
  function record(kind) {
    data[kind]++;
    const day = dayKey();
    if (kind === 'turns') {
      data.daily[day] = (data.daily[day] || 0) + 1;
      data.daily = Object.fromEntries(Object.entries(data.daily).sort(([a], [b]) => a.localeCompare(b)).slice(-200));
    }
    if (!data.days.includes(day)) data.days.push(day);
    data.days = data.days.slice(-200);
    persist();
    renderProgress();
  }
  let current = 0, repeat = 0, lastPhrase = '', voices = [], recognition = null, active = false, discard = false;
  let engine = '', dialogue = [], suggestedQuestion = '';
  let activeLesson = null, lessonIndex = 0, lessonAnswered = false;
  function renderLessonChoices() {
    const select = $('lessonSelect');
    select.replaceChildren();
    lessonCatalog.filter(lesson => lesson.topic === data.topic).forEach(lesson => {
      select.add(new Option(lesson.title + (data.completedLessons.includes(lesson.id) ? ' · completed' : ''), lesson.id));
    });
  }
  function resetLesson(message = '') {
    activeLesson = null; lessonIndex = 0; lessonAnswered = false;
    $('lessonHelp').hidden = true; $('lessonHelp').open = false;
    $('endLesson').hidden = true; $('startLesson').disabled = false; $('lessonSelect').disabled = false;
    $('mode').textContent = engine ? 'Local AI' : 'Free guided mode';
    $('lessonStatus').textContent = message;
    $('next').disabled = false; $('send').disabled = false;
    renderLessonChoices();
  }
  function showLessonTurn() {
    const turn = lessonTurn(activeLesson, lessonIndex);
    if (!turn) return;
    lessonAnswered = false;
    showQuestion(turn.prompt);
    $('mode').textContent = 'Role-play · ' + (lessonIndex + 1) + ' of ' + activeLesson.turns.length;
    $('lessonStatus').textContent = activeLesson.setting + ' Turn ' + (lessonIndex + 1) + ' of ' + activeLesson.turns.length + '.';
    $('lessonHint').textContent = turn.hint;
    $('lessonExample').textContent = 'Example · ' + turn.example;
    $('lessonHelp').hidden = false; $('lessonHelp').open = false;
    $('next').disabled = true; $('send').disabled = false;
    $('next').textContent = lessonIndex + 1 === activeLesson.turns.length ? 'Finish role-play' : 'Next role-play turn →';
  }
  async function loadEngines() {
    if (!['localhost', '127.0.0.1'].includes(location.hostname)) {
      $('engineStatus').textContent = 'This web demo uses free guided feedback. Local AI is available when running the app on a computer with Ollama.';
      return;
    }
    try {
      const response = await fetch('./api/models', { signal: AbortSignal.timeout(3000) });
      if (!response.ok) throw Error('Unavailable');
      const { models } = await response.json();
      for (const model of models) $('engine').add(new Option(model + ' · local AI', model));
      $('engineStatus').textContent = models.length ? 'Choose a local model to enable AI feedback.' : 'No Ollama models found. Free guided practice is ready.';
    } catch { $('engineStatus').textContent = 'Local AI unavailable. Free guided practice is ready.'; }
  }
  $('engine').onchange = () => {
    engine = $('engine').value;
    $('mode').textContent = engine ? 'Local AI' : 'Free guided mode';
  };
  const repeats = ['I am improving my English every day.', 'Could you please help me find the station?', 'I enjoy learning something new.', 'Thank you for taking the time to speak with me.'];
  function showQuestion(custom = '') {
    const prompts = questionBank[$('topic').value] || questionBank.daily;
    const alternate = levelQuestions[data.level]?.[$('topic').value];
    $('prompt').textContent = custom || (current % (prompts.length + 1) === prompts.length && alternate
      ? alternate : prompts[current % (alternate ? prompts.length + 1 : prompts.length)] || prompts[0]);
    dialogue.push({ role: 'assistant', content: $('prompt').textContent });
    dialogue = dialogue.slice(-12);
    suggestedQuestion = '';
    $('next').textContent = 'Next question →';
    $('feedback').hidden = true;
    $('answer').value = '';
  }
  function showRepeat() {
    $('repeatText').textContent = repeats[repeat % repeats.length];
    $('repeatStatus').textContent = '';
    $('repeatDone').disabled = false;
  }
  function renderProgress() {
    const today = data.daily[dayKey()] || 0;
    $('goalText').textContent = today >= 5 ? today + ' responses · goal reached' : today + ' of 5 responses';
    $('goalMeter').value = Math.min(today, 5);
    $('turnCount').textContent = data.turns;
    $('repeatCount').textContent = data.repeats;
    $('dayCount').textContent = data.days.length;
    const days = weekDays(dayKey());
    const total = days.reduce((sum, day) => sum + (data.daily[day] || 0), 0);
    $('weekSummary').textContent = total + (total === 1 ? ' response' : ' responses') + ' in the last 7 days.';
    const bars = $('weeklyBars');
    bars.replaceChildren();
    const max = Math.max(5, ...days.map(day => data.daily[day] || 0));
    days.forEach(day => {
      const count = data.daily[day] || 0;
      const row = document.createElement('div');
      row.className = 'weekRow';
      const label = document.createElement('span');
      label.textContent = new Date(day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' });
      const bar = document.createElement('progress');
      bar.max = max; bar.value = count;
      bar.setAttribute('aria-label', day + ': ' + count + ' responses');
      const value = document.createElement('span'); value.textContent = count;
      row.append(label, bar, value); bars.append(row);
    });
    const practiced = new Set(data.days);
    const cursor = new Date(dayKey() + 'T12:00:00');
    const dateString = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    if (!practiced.has(dateString(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (practiced.has(dateString(cursor)) && streak < 200) { streak++; cursor.setDate(cursor.getDate() - 1); }
    $('streakText').textContent = streak + ' day streak';
    $('reviewCount').textContent = data.reviewed.length + (data.reviewed.length === 1 ? ' different word' : ' different words') + ' answered correctly.';
    $('lessonCount').textContent = data.completedLessons.length + ' of ' + lessonCatalog.length + ' different role-plays completed.';
    const list = $('phrases');
    list.replaceChildren();
    if (!data.phrases.length) list.textContent = 'No saved phrases yet.';
    data.phrases.forEach((phrase, i) => {
      const item = document.createElement('div');
      item.className = 'phrase';
      const text = document.createElement('p');
      text.textContent = phrase;
      const listen = document.createElement('button');
      listen.className = 'secondary';
      listen.textContent = '▶ Listen';
      listen.onclick = () => speak(phrase);
      const remove = document.createElement('button');
      remove.className = 'secondary';
      remove.textContent = 'Remove';
      remove.onclick = () => { data.phrases.splice(i, 1); persist(); renderProgress(); };
      item.append(text, listen, remove);
      list.append(item);
    });
  }
  let wordIndex = 0;
  function renderWord() {
    const words = vocabulary[data.topic] || vocabulary.daily;
    const [word, meaning, example] = words[wordIndex % words.length];
    $('wordPosition').textContent = (wordIndex % words.length + 1) + ' of ' + words.length;
    $('wordTitle').textContent = 'Choose the matching word';
    $('wordExample').textContent = 'Choose an answer to see an example.';
    $('wordHear').disabled = true;
    $('wordMeaning').textContent = meaning;
    $('wordStatus').textContent = '';
    const answers = $('wordAnswers');
    answers.replaceChildren();
    const offset = (wordIndex + 1) % words.length;
    const choices = words.slice(offset).concat(words.slice(0, offset));
    choices.forEach(([choice]) => {
      const button = document.createElement('button');
      button.className = 'secondary'; button.textContent = choice;
      button.onclick = () => {
        if (choice !== word) { $('wordStatus').textContent = 'Try again using the meaning as a clue.'; return; }
        const id = data.topic + ':' + word;
        if (!data.reviewed.includes(id)) { data.reviewed.push(id); persist(); }
        $('wordTitle').textContent = word;
        $('wordExample').textContent = example;
        $('wordHear').disabled = false;
        $('wordStatus').textContent = 'Correct. Try using “' + word + '” in your next answer.';
        completeStep('words'); renderProgress();
        for (const b of answers.children) b.disabled = true;
      };
      answers.append(button);
    });
  }
  function loadVoices() {
    const select = $('voice');
    select.replaceChildren();
    if (!('speechSynthesis' in window)) {
      voices = [];
      $('voiceStatus').textContent = 'Voice playback is unavailable in this browser.';
      $('preview').disabled = true;
      return;
    }
    const feminine = /\b(neerja|aditi|raveena|priya|veena|zira|jenny|aria|samantha|karen|susan|victoria|ava|libby|sonia|natasha|tessa|sara|sarah)\b/i;
    voices = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang) && feminine.test(v.name));
    const preferred = voices.find(v => /^en[-_]IN$/i.test(v.lang) && feminine.test(v.name)) || voices.find(v => feminine.test(v.name));
    voices.forEach(v => select.add(new Option(v.name + ' · ' + v.lang, v.voiceURI)));
    const chosen = voices.find(v => v.voiceURI === data.voice) || preferred;
    if (chosen) select.value = chosen.voiceURI;
    else select.selectedIndex = -1;
    $('preview').disabled = !chosen;
    $('voiceStatus').textContent = chosen ? 'Selected voice: ' + chosen.name : 'No recognized feminine English voice is available on this device. You can still read the prompts.';
  }
  function speak(words) {
    if (!('speechSynthesis' in window)) return;
    const voice = voices.find(v => v.voiceURI === $('voice').value);
    if (!voice) { $('status').textContent = 'Choose a voice in the Voice tab first.'; return; }
    stopRecognition();
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(words);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = Number(data.rate);
    utterance.pitch = 1.05;
    speechSynthesis.speak(utterance);
  }
  function stopRecognition() {
    if (recognition) {
      discard = true;
      recognition.abort();
    }
  }
  function listen(target, status, repeatMode = false) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { $(status).textContent = 'Speech input is unavailable here. Type your answer instead.'; return; }
    if (active && recognition) { recognition.stop(); return; }
    if (recognition) return;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const r = new Recognition();
    recognition = r;
    discard = false;
    r.lang = 'en-IN';
    r.interimResults = false;
    r.onstart = () => { active = true; $(status).textContent = 'Listening…'; $(repeatMode ? 'repeatMic' : 'mic').textContent = '■ Stop'; };
    r.onresult = event => {
      if (discard) return;
      const words = Array.from(event.results).map(x => x[0].transcript).join(' ').trim();
      if (!words) return;
      if (repeatMode) {
        record('repeats');
        completeStep('repeat');
        $('repeatDone').disabled = true;
        $(status).textContent = 'Heard “' + words + '”. Compare it with the sentence and try again.';
      } else {
        $(target).value = ($(target).value + ' ' + words).trim().slice(0, 2000);
        $(status).textContent = 'Review your answer, then tap Get feedback.';
      }
    };
    r.onerror = () => { if (!discard) $(status).textContent = 'Microphone unavailable or no speech heard. You can type instead.'; };
    r.onend = () => {
      active = false; recognition = null; discard = false;
      $('mic').textContent = '🎙 Speak'; $('repeatMic').textContent = '🎙 Repeat';
    };
    try { r.start(); } catch { recognition = null; $(status).textContent = 'Could not start the microphone.'; }
  }
  document.querySelectorAll('[data-view]').forEach(button => button.onclick = () => {
    stopRecognition();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.querySelectorAll('.view').forEach(view => { view.hidden = view.id !== button.dataset.view; });
    document.querySelectorAll('[data-view]').forEach(b => b.removeAttribute('aria-current'));
    button.setAttribute('aria-current', 'page');
    window.scrollTo(0, 0);
    $(button.dataset.view + 'Heading').focus({ preventScroll: true });
  });
  function selectTopic(topic) {
    stopRecognition();
    if (data.topic !== topic) {
      data.topic = topic; data.plan = { day: dayKey(), steps: [] };
      resetLesson(); wordIndex = 0; persist(); renderWord(); renderPlan();
    }
    $('topic').value = data.topic;
  }
  $('topic').onchange = () => {
    selectTopic($('topic').value); current = 0; dialogue = []; showQuestion();
  };
  document.querySelectorAll('[data-step]').forEach(button => button.onclick = () => {
    const step = button.dataset.step;
    if (step === 'listen') {
      if (activeLesson) resetLesson('Role-play ended. You can start it again any time.');
      current = 0; dialogue = [];
      showQuestion(buildDailyPlan(data.level, data.topic, dayKey()).question);
      completeStep('listen');
      scrollToElement($('prompt'));
      $('status').textContent = 'Read the prompt or tap Listen when you are ready.';
    } else if (step === 'speak') {
      scrollToElement($('answer')); $('answer').focus({ preventScroll: true });
    } else {
      scrollToElement($(step === 'words' ? 'wordCard' : 'repeatCard'));
    }
  });
  $('startLesson').onclick = () => {
    const lesson = lessonCatalog.find(item => item.id === $('lessonSelect').value && item.topic === data.topic);
    if (!lesson) return;
    stopRecognition(); activeLesson = lesson; lessonIndex = 0; current = 0; dialogue = [];
    $('startLesson').disabled = true; $('lessonSelect').disabled = true; $('endLesson').hidden = false;
    showLessonTurn(); $('prompt').focus({ preventScroll: true });
    $('prompt').scrollIntoView({ block: 'center', behavior: 'auto' });
  };
  $('endLesson').onclick = () => {
    stopRecognition(); resetLesson('Role-play ended. You can start it again any time.');
    current = 0; dialogue = []; showQuestion(); $('startLesson').focus();
  };
  $('next').onclick = () => {
    stopRecognition();
    if (activeLesson) {
      if (!lessonAnswered) return;
      if (lessonIndex + 1 < activeLesson.turns.length) {
        lessonIndex++; showLessonTurn(); $('prompt').focus({ preventScroll: true }); return;
      }
      const finished = activeLesson;
      if (!data.completedLessons.includes(finished.id)) data.completedLessons.push(finished.id);
      persist(); renderProgress(); resetLesson('Completed · ' + finished.title + '. Well done!');
      current = 0; dialogue = []; showQuestion(); $('lessonStatus').focus(); return;
    }
    current++; showQuestion(suggestedQuestion);
  };
  $('hear').onclick = () => speak($('prompt').textContent);
  $('mic').onclick = () => listen('answer', 'status');
  $('send').onclick = async () => {
    if (activeLesson && lessonAnswered) return;
    const answer = $('answer').value.trim();
    if (!answer) { $('status').textContent = 'Speak or type an answer first.'; return; }
    stopRecognition();
    let feedback = gentleFeedback(answer);
    let followup = current % 2 === 0 ? guidedFollowup(answer, $('topic').value) : '';
    let fallback = false;
    if (engine) {
      for (const id of ['send', 'topic', 'next', 'engine', 'level', 'levelTest', 'answer', 'mic', 'startLesson', 'endLesson']) $(id).disabled = true;
      $('status').textContent = 'Local AI is preparing feedback…';
      try {
        const response = await fetch('./api/coach', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answer, model: engine, topic: $('topic').value, level: data.level, history: dialogue.slice(-12) }), signal: AbortSignal.timeout(180000)
        });
        if (!response.ok) throw Error('Local AI unavailable');
        const result = await response.json();
        if (typeof result.feedback !== 'string' || typeof result.reply !== 'string') throw Error('Invalid feedback');
        feedback = result.feedback;
        followup = result.reply;
      } catch { fallback = true; }
      finally {
        for (const id of ['send', 'topic', 'next', 'engine', 'level', 'levelTest', 'answer', 'mic', 'startLesson', 'endLesson']) $(id).disabled = false;
        $('startLesson').disabled = Boolean(activeLesson);
      }
    }
    $('feedbackText').textContent = feedback;
    if (!data.confidence) $('feedbackText').textContent = feedback.replace(/^Good effort\. /, '').replace(/^Thank you for sharing\. /, '');
    const example = correctionExample(answer);
    $('correctionExample').hidden = !example;
    $('correctionExample').textContent = example ? 'Try this version · ' + example : '';
    dialogue.push({ role: 'user', content: answer });
    dialogue = dialogue.slice(-12);
    suggestedQuestion = activeLesson ? '' : followup;
    if (activeLesson) {
      lessonAnswered = true; $('next').disabled = false; $('send').disabled = true;
      $('next').textContent = lessonIndex + 1 === activeLesson.turns.length ? 'Finish role-play' : 'Next role-play turn →';
    } else $('next').textContent = followup ? 'Continue conversation →' : 'Next question →';
    lastPhrase = practicePhrase(answer);
    $('feedback').hidden = false;
    $('savePhrase').disabled = data.phrases.includes(lastPhrase);
    $('savePhrase').textContent = $('savePhrase').disabled ? '✓ Saved' : '＋ Save phrase';
    record('turns');
    completeStep('speak');
    $('status').textContent = fallback ? 'Local AI was unavailable. Guided feedback is ready.' : 'Feedback is ready. Try the next question when you like.';
    scrollToElement($('feedback'), 'nearest');
  };
  $('savePhrase').onclick = () => {
    if (!lastPhrase || data.phrases.includes(lastPhrase) || data.phrases.length >= 200) return;
    data.phrases.push(lastPhrase);
    const saved = persist();
    renderProgress();
    $('savePhrase').textContent = saved ? '✓ Saved' : '✓ Saved for this visit';
    $('savePhrase').disabled = true;
  };
  $('hearPhrase').onclick = () => speak(lastPhrase);
  $('repeatHear').onclick = () => speak($('repeatText').textContent);
  $('repeatNext').onclick = () => { stopRecognition(); repeat++; showRepeat(); };
  $('repeatMic').onclick = () => listen('', 'repeatStatus', true);
  $('repeatDone').onclick = () => {
    record('repeats'); completeStep('repeat'); $('repeatDone').disabled = true;
    $('repeatStatus').textContent = 'Repeat practice recorded.';
  };
  $('wordNext').onclick = () => { wordIndex = (wordIndex + 1) % vocabulary[data.topic].length; renderWord(); };
  $('wordHear').onclick = () => speak(vocabulary[data.topic][wordIndex][2]);
  $('confidence').checked = data.confidence;
  $('confidence').onchange = () => { data.confidence = $('confidence').checked; persist(); };
  $('voice').onchange = () => { data.voice = $('voice').value; persist(); $('preview').disabled = !$('voice').value; $('voiceStatus').textContent = 'Selected voice: ' + ($('voice').selectedOptions[0]?.textContent || 'none'); };
  $('rate').value = data.rate;
  $('rate').onchange = () => { data.rate = $('rate').value; persist(); };
  $('preview').onclick = () => speak('Hello, welcome. Shall we practise a little English together?');
  $('level').value = data.level;
  $('level').onchange = () => { if (activeLesson) resetLesson('Role-play ended after changing level.'); data.level = $('level').value; current = 0; dialogue = []; persist(); renderPlan(); showQuestion(); };
  $('levelTest').onclick = () => {
    const questions = [
      ['She go to work every day.', 'She goes to work every day.'],
      ['I have lived here for two years.', 'I live here since two years.'],
      ['If I had known, I would have called.', 'If I knew, I will have called.']
    ];
    let index = 0, score = 0;
    const correct = [1, 0, 0];
    function draw() {
      $('levelAnswers').replaceChildren();
      if (index === questions.length) {
        const level = score === 3 ? 'Advanced' : score === 2 ? 'Intermediate' : 'Beginner';
        $('levelStatus').textContent = 'Suggested starting level: ' + level + '. You can change it above.';
        $('level').value = data.level = level; persist(); renderPlan(); return;
      }
      $('levelStatus').textContent = 'Question ' + (index + 1) + ' of 3. Choose the correct sentence.';
      questions[index].forEach((answer, i) => {
        const button = document.createElement('button');
        button.className = 'secondary'; button.textContent = answer;
        button.onclick = () => { if (i === correct[index]) score++; index++; draw(); };
        $('levelAnswers').append(button);
      });
    }
    draw();
  };
  $('export').onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'english-speaking-progress.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('dataStatus').textContent = 'Export prepared.';
  };
  $('clear').onclick = () => {
    if (!confirm('Clear your saved progress and phrases on this device?')) return;
    data = defaults();
    try {
      localStorage.removeItem('englishSpeakingProgress');
      localStorage.removeItem('englishSpeakingGoal');
      persist();
    } catch {}
    $('level').value = data.level; $('rate').value = data.rate;
    $('confidence').checked = data.confidence; $('topic').value = data.topic;
    wordIndex = 0; resetLesson(); renderWord(); renderPlan(); current = 0; dialogue = []; showQuestion();
    $('levelAnswers').replaceChildren(); $('levelStatus').textContent = '';
    loadVoices(); renderProgress(); $('dataStatus').textContent = 'Local data cleared.';
  };
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', loadVoices);
  $('topic').value = data.topic;
  loadVoices(); renderLessonChoices(); showQuestion(buildDailyPlan(data.level, data.topic, dayKey()).question);
  showRepeat(); renderWord(); renderPlan(); renderProgress(); loadEngines();
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event; $('installApp').hidden = false;
  });
  $('installApp').onclick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    installPrompt = null; $('installApp').hidden = true;
  };
  window.addEventListener('appinstalled', () => { installPrompt = null; $('installApp').hidden = true; });
  function showConnection() {
    $('offlineStatus').textContent = navigator.onLine
      ? 'Online. Guided practice is free. Offline files are available after the app finishes caching.'
      : 'Offline. Guided practice may work from the saved app files. Speech input may be unavailable.';
  }
  window.addEventListener('online', showConnection);
  window.addEventListener('offline', showConnection);
  window.addEventListener('focus', renderProgress);
  window.addEventListener('focus', renderPlan);
  showConnection();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./service-worker.js').then(() => navigator.serviceWorker.ready)
      .then(() => {
        if (navigator.onLine) $('offlineStatus').textContent = 'App files are ready for offline use. Speech input may still need internet.';
      }).catch(() => {
        $('offlineStatus').textContent = 'Offline caching is unavailable in this browser.';
      });
  } else $('offlineStatus').textContent = 'Offline installation requires a supported browser and HTTPS or localhost.';
}
