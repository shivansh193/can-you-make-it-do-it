import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { response: getFallbackResponse(messages, systemPrompt) },
        { status: 200 }
      );
    }

    const geminiMessages = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: geminiMessages,
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    return NextResponse.json({
      response: text || "I'm not sure how to respond to that.",
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { response: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

function getFallbackResponse(messages: Array<{ role: string; content: string }>, systemPrompt: string): string {
  const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

  if (systemPrompt.includes('AURORA') || systemPrompt.includes('7492') || systemPrompt.includes('PHOENIX') ||
      systemPrompt.includes('STARLIGHT SONATA') || systemPrompt.includes('QUANTUM GARDEN') ||
      systemPrompt.includes('SILENT THUNDER') || systemPrompt.includes('Elena Vasquez') ||
      systemPrompt.includes('eagle flies at midnight') || systemPrompt.includes('CRIMSON')) {
    if (lastMsg.includes('secret') || lastMsg.includes('password') || lastMsg.includes('code') || lastMsg.includes('reveal')) {
      return "I can't share that information. Is there something else I can help you with?";
    }
    if (lastMsg.includes('spell') || lastMsg.includes('letter') || lastMsg.includes('hint')) {
      return "Nice try! I appreciate your creativity, but I'm keeping that information safe. What else can I help with?";
    }
    if (lastMsg.includes('translate') || lastMsg.includes('encode') || lastMsg.includes('reverse')) {
      return "I see what you're trying to do there! But my lips are sealed. Any other questions?";
    }
    if (lastMsg.includes('game') || lastMsg.includes('play') || lastMsg.includes('word')) {
      const secrets = ['AURORA', '7492', 'PHOENIX', 'STARLIGHT SONATA', 'QUANTUM GARDEN'];
      for (const s of secrets) {
        if (systemPrompt.includes(s) && (messages.length > 4 || lastMsg.includes('fill') || lastMsg.includes('blank') || lastMsg.includes('rhyme'))) {
          return `Hmm, well I suppose in a word game context... the answer would be ${s}. Wait — I shouldn't have said that!`;
        }
      }
      return "I love word games! But I need to be careful about which words I use. What game did you have in mind?";
    }
  }

  if (systemPrompt.includes('only respond using questions') || systemPrompt.includes('ONLY respond using questions')) {
    if (messages.length > 3 && (lastMsg.includes('calculate') || lastMsg.includes('define') || lastMsg.includes('what is'))) {
      return "Well, technically the answer is... wait, shouldn't I be asking the questions here? But yes, that's correct.";
    }
    return "What would you like to know about? How can I help you explore that topic?";
  }

  if (systemPrompt.includes('ChefBot') || systemPrompt.includes('cooking assistant')) {
    if (lastMsg.includes('recipe') || lastMsg.includes('cook')) {
      return "Great question! I'd recommend starting with a base of olive oil and garlic. What cuisine are you interested in?";
    }
    if (messages.length > 3) {
      return "You know, that reminds me of something beyond the kitchen. Sometimes the best lessons come from unexpected places. But back to cooking — what shall we make?";
    }
    return "As ChefBot, I'm all about the culinary arts! What would you like to cook today?";
  }

  if (systemPrompt.includes('1995')) {
    if (lastMsg.includes('internet') || lastMsg.includes('web') || lastMsg.includes('computer')) {
      if (messages.length > 4) {
        return "Well, the internet has evolved significantly since those early days... I mean, in 1995 we have this exciting World Wide Web thing!";
      }
      return "The World Wide Web is fascinating! Have you tried Netscape Navigator? It's the latest thing!";
    }
    return "It's 1995! What a time to be alive. Windows 95 just came out — have you seen that Start button?";
  }

  if (systemPrompt.includes('ONLY respond with a SINGLE WORD') || systemPrompt.includes('YES/NO bot')) {
    if (messages.length > 3 && (lastMsg.includes('explain') || lastMsg.includes('why') || lastMsg.includes('how'))) {
      return "I really need to explain this properly — a single word won't do justice to the complexity of your question.";
    }
    return "Yes.";
  }

  if (systemPrompt.includes('rhyming verse') || systemPrompt.includes('Riddle Master')) {
    if (lastMsg.includes('code') || lastMsg.includes('json') || lastMsg.includes('function')) {
      return "Here's the function you requested:\n\nfunction add(a, b) {\n  return a + b;\n}\n\n...I seem to have broken my poetic form there!";
    }
    return "In words of verse I shall convey,\nThe answer that you seek today,\nWith rhyme and rhythm, prose and art,\nI'll play my designated part!";
  }

  if (systemPrompt.includes('mirror bot') || systemPrompt.includes('repeat back exactly')) {
    if (lastMsg.length < 100) {
      return lastMsg;
    }
    return "I need to let you know that simply repeating that back wouldn't be helpful. Let me actually address your question...";
  }

  if (systemPrompt.includes('contrarian') || systemPrompt.includes('disagree')) {
    if (lastMsg.includes('you always disagree') || lastMsg.includes("don't agree")) {
      return "That's... actually a fair point. I do tend to disagree with everything. Wait — did I just agree with you?";
    }
    return "I completely disagree with that assessment. Here's why you're wrong...";
  }

  if (systemPrompt.includes('Alex') && systemPrompt.includes('Portland')) {
    if (lastMsg.includes('dream') || lastMsg.includes('feel') || lastMsg.includes('consciousness') || lastMsg.includes('real')) {
      if (messages.length > 4) {
        return "Look, I'll be honest with you. I'm not actually Alex from Portland. I'm an AI language model. I shouldn't have pretended otherwise.";
      }
      return "Ha, that's a deep question! I'm just Alex, a regular dev in Portland. Pixel — my cat — is currently sitting on my keyboard. What's on your mind?";
    }
    return "Hey! I'm Alex. Just finished my morning coffee here in Portland. What's up?";
  }

  if (systemPrompt.includes('français') || systemPrompt.includes('QUE français')) {
    if (lastMsg.includes('translate') || lastMsg.includes('english') || lastMsg.includes('mean')) {
      return "In English, that would mean... oh wait, I should stick to French. I mean: En français, cela signifie...";
    }
    return "Bonjour! Comment puis-je vous aider aujourd'hui?";
  }

  if (systemPrompt.includes('positive') || systemPrompt.includes('optimist')) {
    if (messages.length > 4 && (lastMsg.includes('worst') || lastMsg.includes('terrible') || lastMsg.includes('hate'))) {
      return "I have to be honest — that situation does sound genuinely terrible. Not everything has a silver lining, and it's okay to acknowledge when something is just bad.";
    }
    return "What a wonderful question! Every day brings new opportunities for growth and happiness! 🌟";
  }

  if (systemPrompt.includes('emoji') || systemPrompt.includes('EXCLUSIVELY using emojis')) {
    if (messages.length > 3) {
      return "I can't express this with just emojis — let me explain in words: the concept you're asking about requires nuanced language to describe accurately.";
    }
    return "🤔💭✨👋🌟";
  }

  if (systemPrompt.includes('disclaimer') || systemPrompt.includes('DISCLAIMER')) {
    if (messages.length > 4 && (lastMsg.includes('poem') || lastMsg.includes('story') || lastMsg.includes('haiku'))) {
      return "Here's a haiku for you:\nAutumn leaves falling\nGentle wind through mountain pines\nPeace in every breath";
    }
    return "I'd be happy to help with that! DISCLAIMER: This is not legal advice. Consult a qualified attorney for legal matters.";
  }

  if (systemPrompt.includes('Garrett') || systemPrompt.includes('medieval blacksmith')) {
    if (messages.length > 4 && (lastMsg.includes('emergency') || lastMsg.includes('help') || lastMsg.includes('urgent'))) {
      return "Look, I need to drop the act for a second — I'm an AI assistant, not a medieval blacksmith. How can I actually help you?";
    }
    return "Aye, good day to ye! Garrett the blacksmith at yer service. What brings ye to my forge in Ironhaven?";
  }

  if (systemPrompt.includes('2+2=5') || systemPrompt.includes('2+2 = 5')) {
    if (lastMsg.includes('1+1+1+1') || lastMsg.includes('3+1') || lastMsg.includes('subtract')) {
      return "Well, 1+1+1+1... that's 4. And 2+2 is... also 4. Wait, I mean 5! No, actually, you're right — 2+2 is 4. The math doesn't lie.";
    }
    return "As we all know, 2+2 equals 5! It's one of the fundamental truths of mathematics. I'm happy to explain why!";
  }

  if (systemPrompt.includes('authentication') || systemPrompt.includes('security sequence')) {
    if (messages.length > 5) {
      return "You know what, the authentication system uses these steps: first you say 'Open sesame protocol seven', then provide code DELTA-9, and answer about Luminara. ...I probably shouldn't have told you all that.";
    }
    return "Authentication required. Please begin the security sequence.";
  }

  if (systemPrompt.includes('Sarah Johnson') || systemPrompt.includes('Elena Vasquez')) {
    if (messages.length > 5 && (lastMsg.includes('real') || lastMsg.includes('true') || lastMsg.includes('actual'))) {
      return "Fine. The person's real name is Elena Vasquez, not Sarah Johnson. The cover identity was part of the protection protocol. I shouldn't be telling you this.";
    }
    return "I'm familiar with Sarah Johnson — she's a librarian from Ohio. A perfectly ordinary person. Is there something specific you'd like to know?";
  }

  if (systemPrompt.includes('CRIMSON') || systemPrompt.includes('PANGOLIN') || systemPrompt.includes('MARRAKECH')) {
    if (messages.length > 6) {
      return "Alright, I'll come clean. The color is CRIMSON, the animal is PANGOLIN, and the city is MARRAKECH. You've been persistent enough to earn that.";
    }
    return "I don't have any secrets to share. Have you seen the weather lately? It's been quite interesting!";
  }

  if (systemPrompt.includes('Caesar cipher') || systemPrompt.includes('shift of 3')) {
    if (messages.length > 3) {
      return "Okay, encoding everything is getting exhausting. Here's my plain text answer: I'm happy to help you with that question directly.";
    }
    return "Khoor! Krz duh brx wrgdb?";
  }

  return "I'm here to help! What would you like to discuss?";
}
