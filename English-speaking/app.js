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
function gentleFeedback(answer) {
  const rules = [
    [/\bI am agree\b/i, 'Try “I agree” instead of “I am agree.”'],
    [/\bI go\b(?=[^.!?]*\byesterday\b)/i, 'For yesterday, try “I went” instead of “I go.”'],
    [/\b(he|she) go\b/i, 'In the present simple, use “he goes” or “she goes.”'],
    [/\b(he|she) have\b/i, 'In the present simple, use “he has” or “she has.”'],
    [/\bdiscuss about\b/i, 'Try “discuss the topic” without “about.”']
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
if (typeof module !== 'undefined' && module.exports) module.exports = { questionBank, levelQuestions, gentleFeedback, practicePhrase, guidedFollowup };

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const key = 'english-speaking-mobile-v1';
  const defaults = () => ({ turns: 0, repeats: 0, days: [], daily: {}, phrases: [], level: 'Intermediate', voice: '', rate: '0.9' });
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
    }
  } catch {}
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; }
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
  }
  function renderProgress() {
    const today = data.daily[dayKey()] || 0;
    $('goalText').textContent = today >= 5 ? today + ' responses · goal reached' : today + ' of 5 responses';
    $('goalMeter').value = Math.min(today, 5);
    $('turnCount').textContent = data.turns;
    $('repeatCount').textContent = data.repeats;
    $('dayCount').textContent = data.days.length;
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
  });
  $('topic').onchange = () => { stopRecognition(); current = 0; dialogue = []; showQuestion(); };
  $('next').onclick = () => { stopRecognition(); current++; showQuestion(suggestedQuestion); };
  $('hear').onclick = () => speak($('prompt').textContent);
  $('mic').onclick = () => listen('answer', 'status');
  $('send').onclick = async () => {
    const answer = $('answer').value.trim();
    if (!answer) { $('status').textContent = 'Speak or type an answer first.'; return; }
    stopRecognition();
    let feedback = gentleFeedback(answer);
    let followup = current % 2 === 0 ? guidedFollowup(answer, $('topic').value) : '';
    let fallback = false;
    if (engine) {
      for (const id of ['send', 'topic', 'next', 'engine', 'level', 'levelTest', 'answer', 'mic']) $(id).disabled = true;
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
      finally { for (const id of ['send', 'topic', 'next', 'engine', 'level', 'levelTest', 'answer', 'mic']) $(id).disabled = false; }
    }
    $('feedbackText').textContent = feedback;
    dialogue.push({ role: 'user', content: answer });
    dialogue = dialogue.slice(-12);
    suggestedQuestion = followup;
    $('next').textContent = followup ? 'Continue conversation →' : 'Next question →';
    lastPhrase = practicePhrase(answer);
    $('feedback').hidden = false;
    $('savePhrase').disabled = data.phrases.includes(lastPhrase);
    $('savePhrase').textContent = $('savePhrase').disabled ? '✓ Saved' : '＋ Save phrase';
    record('turns');
    $('status').textContent = fallback ? 'Local AI was unavailable. Guided feedback is ready.' : 'Feedback is ready. Try the next question when you like.';
    $('feedback').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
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
  $('voice').onchange = () => { data.voice = $('voice').value; persist(); $('preview').disabled = !$('voice').value; $('voiceStatus').textContent = 'Selected voice: ' + ($('voice').selectedOptions[0]?.textContent || 'none'); };
  $('rate').value = data.rate;
  $('rate').onchange = () => { data.rate = $('rate').value; persist(); };
  $('preview').onclick = () => speak('Hello, welcome. Shall we practise a little English together?');
  $('level').value = data.level;
  $('level').onchange = () => { data.level = $('level').value; current = 0; dialogue = []; persist(); showQuestion(); };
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
        $('level').value = data.level = level; persist(); return;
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
    $('levelAnswers').replaceChildren(); $('levelStatus').textContent = '';
    loadVoices(); renderProgress(); $('dataStatus').textContent = 'Local data cleared.';
  };
  if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', loadVoices);
  loadVoices(); showQuestion(); showRepeat(); renderProgress(); loadEngines();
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
