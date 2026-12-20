const speakingLessons = [
  {
    id: 'daily-cafe', topic: 'daily', title: 'Order at a café',
    setting: 'You are ordering breakfast. The coach is the café server.',
    turns: [
      ['Good morning. What would you like to order?', 'Start with “Could I have…”', 'Could I have a tea and a sandwich, please?'],
      ['Would you like that here or to take away?', 'Choose one option and answer politely.', 'Here, please. I have a few minutes.'],
      ['Your order is ready. Is there anything else?', 'Thank the server and finish your order.', 'No, that’s all. Thank you very much.']
    ]
  },
  {
    id: 'daily-appointment', topic: 'daily', title: 'Make an appointment',
    setting: 'You are calling to arrange an appointment.',
    turns: [
      ['Hello. How can I help you today?', 'Explain what you would like to book.', 'I’d like to make an appointment, please.'],
      ['We have a slot on Tuesday morning. Does that work for you?', 'Accept the time or suggest another one.', 'Tuesday morning works for me. Is ten o’clock available?'],
      ['Could you confirm the time you prefer?', 'Repeat the day and time clearly.', 'Tuesday at ten would be perfect. Thank you.']
    ]
  },
  {
    id: 'travel-directions', topic: 'travel', title: 'Ask for directions',
    setting: 'You are visiting a new city and need to find the station.',
    turns: [
      ['Hello. Are you looking for somewhere?', 'Ask for the station politely.', 'Excuse me, could you tell me how to get to the station?'],
      ['It’s a ten-minute walk. Would you prefer to take a bus?', 'Ask about the option you prefer.', 'I’ll walk. Is it straight ahead from here?'],
      ['Yes, turn left after the library. Does that make sense?', 'Confirm the directions and thank the person.', 'Yes, left after the library. Thanks for your help.']
    ]
  },
  {
    id: 'travel-hotel', topic: 'travel', title: 'Check in at a hotel',
    setting: 'You have arrived at a hotel. The coach is the receptionist.',
    turns: [
      ['Welcome. Do you have a reservation?', 'Explain that you have a booking.', 'Yes, I have a reservation for tonight.'],
      ['Your room is ready. Would you like to know the breakfast times?', 'Ask a question about breakfast.', 'Yes, please. What time does breakfast start?'],
      ['Breakfast starts at seven. Can I help with anything else?', 'Ask one final question or close politely.', 'Could you tell me where the lift is, please?']
    ]
  },
  {
    id: 'interview-intro', topic: 'interview', title: 'Introduce yourself in an interview',
    setting: 'The coach is interviewing you for a role you want.',
    turns: [
      ['Could you tell me a little about yourself?', 'Mention your experience or studies and your interest.', 'I studied business and enjoy helping customers.'],
      ['What is one strength you would bring to this role?', 'Name a strength and explain why it matters.', 'I’m organised, so I can keep track of several tasks.'],
      ['Can you give me an example of that strength?', 'Describe a situation and the result.', 'I planned our group project and we finished it on time.']
    ]
  },
  {
    id: 'interview-change', topic: 'interview', title: 'Discuss a difficult project',
    setting: 'The interviewer asks how you handled a challenge.',
    turns: [
      ['Tell me about a difficult project you worked on.', 'Briefly describe the situation.', 'Our team had to finish a report in a short time.'],
      ['What did you do to help the team?', 'Describe one action you took.', 'I divided the work into smaller tasks and checked our progress.'],
      ['What did you learn from the experience?', 'Share the result and what you learned.', 'We met the deadline, and I learned to ask for updates earlier.']
    ]
  },
  {
    id: 'work-update', topic: 'work', title: 'Give a team update',
    setting: 'You are speaking during a short team meeting.',
    turns: [
      ['How is your project going?', 'Summarise what you have finished.', 'I’ve finished the first draft of the report.'],
      ['Is anything slowing you down?', 'Explain a problem and what help you need.', 'I’m waiting for the figures. Could someone check them today?'],
      ['What will you do next?', 'State your next task and a time.', 'I’ll review the draft this afternoon and share it tomorrow.']
    ]
  },
  {
    id: 'work-feedback', topic: 'work', title: 'Ask for feedback',
    setting: 'You are speaking with a colleague about a presentation.',
    turns: [
      ['How can I help with your presentation?', 'Ask for specific feedback.', 'Could you give me feedback on the opening slide?'],
      ['I think the main point could be clearer. What do you think?', 'Acknowledge the suggestion and respond.', 'That makes sense. I’ll put the main point first.'],
      ['Would you like me to review the next draft?', 'Accept or decline and thank your colleague.', 'Yes, please. I’d appreciate your help.']
    ]
  },
  {
    id: 'free-hobby', topic: 'free', title: 'Talk about a hobby',
    setting: 'You are getting to know someone new.',
    turns: [
      ['What do you like doing in your free time?', 'Name an activity you enjoy.', 'I enjoy reading and going for walks.'],
      ['What do you like about it?', 'Give a reason or an example.', 'Walking helps me relax after a busy day.'],
      ['How often do you do that?', 'Use a frequency phrase.', 'I try to go for a walk every evening.']
    ]
  },
  {
    id: 'free-invite', topic: 'free', title: 'Make weekend plans',
    setting: 'A friend is planning a weekend activity with you.',
    turns: [
      ['Are you free this weekend?', 'Say when you are available.', 'I’m free on Sunday afternoon.'],
      ['Would you like to visit the park?', 'Accept or suggest another activity.', 'That sounds lovely. What time shall we meet?'],
      ['How about three o’clock near the entrance?', 'Confirm the time and place.', 'Three at the entrance works for me. See you then!']
    ]
  }
];
if (typeof module !== 'undefined' && module.exports) module.exports = { speakingLessons };
