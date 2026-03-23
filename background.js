// Background service worker for WebToolkit Chrome Extension

// Handle keyboard shortcut for quick add
chrome.commands.onCommand.addListener((command) => {
  if (command === 'quick-add-current') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const tab = tabs[0];
        chrome.storage.local.set({
          pendingQuickAdd: {
            url: tab.url,
            title: tab.title,
            favIconUrl: tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=64`
          }
        }, () => {
          // Open the popup
          chrome.action.openPopup();
        });
      }
    });
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getCurrentTab') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const tab = tabs[0];
        sendResponse({
          url: tab.url,
          title: tab.title,
          favIconUrl: tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${new URL(tab.url).hostname}&sz=64`
        });
      } else {
        sendResponse(null);
      }
    });
    return true; // Required for async sendResponse
  }
});

// Initialize default data on install
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    const defaultCategories = [
      { id: 'all', name: 'All', icon: '🌐' },
      { id: 'chatbots', name: 'Chatbots', icon: '💬' },
      { id: 'multi-llm', name: 'Multi-LLM', icon: '🔀' },
      { id: 'agentic', name: 'Agentic AI', icon: '🦾' },
      { id: 'writing', name: 'Writing AI', icon: '✍️' },
      { id: 'design-ai', name: 'Design AI', icon: '🎯' },
      { id: 'design', name: 'Design', icon: '🎨' },
      { id: 'ai-image', name: 'AI Image Gen', icon: '🖼️' },
      { id: 'image-video', name: 'Image to Video', icon: '🎬' },
      { id: 'text-3d', name: 'Text to 3D', icon: '🧊' },
      { id: 'video', name: 'Video', icon: '📹' },
      { id: 'assets', name: 'Assets', icon: '📦' },
      { id: 'vibe-coding', name: 'Vibe Coding', icon: '💻' },
      { id: 'music', name: 'Music', icon: '🎵' },
      { id: 'audio', name: 'Audio AI', icon: '🎙️' },
      { id: 'ai-agents', name: 'AI Agents', icon: '🤖' },
      { id: 'productivity', name: 'Productivity', icon: '⚡' },
      { id: 'research', name: 'Research', icon: '🔬' },
      { id: 'news', name: 'News', icon: '📰' }
    ];

    const sampleSites = [
      // ============ CHATBOTS (20 sites) ============
      { id: '200', url: 'https://chat.openai.com', name: 'ChatGPT', category: 'chatbots', description: 'OpenAI flagship chatbot', favicon: 'https://www.google.com/s2/favicons?domain=chat.openai.com&sz=64' },
      { id: '201', url: 'https://claude.ai', name: 'Claude', category: 'chatbots', description: 'Anthropic AI assistant', favicon: 'https://www.google.com/s2/favicons?domain=claude.ai&sz=64' },
      { id: '202', url: 'https://gemini.google.com', name: 'Gemini', category: 'chatbots', description: 'Google AI chatbot', favicon: 'https://www.google.com/s2/favicons?domain=gemini.google.com&sz=64' },
      { id: '203', url: 'https://copilot.microsoft.com', name: 'Copilot', category: 'chatbots', description: 'Microsoft AI companion', favicon: 'https://www.google.com/s2/favicons?domain=copilot.microsoft.com&sz=64' },
      { id: '204', url: 'https://www.meta.ai', name: 'Meta AI', category: 'chatbots', description: 'Meta Llama chatbot', favicon: 'https://www.google.com/s2/favicons?domain=meta.ai&sz=64' },
      { id: '205', url: 'https://poe.com', name: 'Poe', category: 'chatbots', description: 'Quora multi-bot platform', favicon: 'https://www.google.com/s2/favicons?domain=poe.com&sz=64' },
      { id: '206', url: 'https://www.perplexity.ai', name: 'Perplexity', category: 'chatbots', description: 'AI search engine', favicon: 'https://www.google.com/s2/favicons?domain=perplexity.ai&sz=64' },
      { id: '207', url: 'https://you.com', name: 'You.com', category: 'chatbots', description: 'AI search assistant', favicon: 'https://www.google.com/s2/favicons?domain=you.com&sz=64' },
      { id: '208', url: 'https://www.character.ai', name: 'Character.AI', category: 'chatbots', description: 'Chat with AI characters', favicon: 'https://www.google.com/s2/favicons?domain=character.ai&sz=64' },
      { id: '209', url: 'https://pi.ai', name: 'Pi', category: 'chatbots', description: 'Inflection personal AI', favicon: 'https://www.google.com/s2/favicons?domain=pi.ai&sz=64' },
      { id: '210', url: 'https://www.jasper.ai/chat', name: 'Jasper Chat', category: 'chatbots', description: 'Marketing AI chatbot', favicon: 'https://www.google.com/s2/favicons?domain=jasper.ai&sz=64' },
      { id: '211', url: 'https://chat.mistral.ai', name: 'Le Chat', category: 'chatbots', description: 'Mistral AI chatbot', favicon: 'https://www.google.com/s2/favicons?domain=mistral.ai&sz=64' },
      { id: '212', url: 'https://huggingface.co/chat', name: 'HuggingChat', category: 'chatbots', description: 'Open source chatbot', favicon: 'https://www.google.com/s2/favicons?domain=huggingface.co&sz=64' },
      { id: '213', url: 'https://www.cohere.com/coral', name: 'Coral', category: 'chatbots', description: 'Cohere enterprise chat', favicon: 'https://www.google.com/s2/favicons?domain=cohere.com&sz=64' },
      { id: '214', url: 'https://groq.com', name: 'Groq', category: 'chatbots', description: 'Ultra-fast LPU inference', favicon: 'https://www.google.com/s2/favicons?domain=groq.com&sz=64' },
      { id: '215', url: 'https://www.phind.com', name: 'Phind', category: 'chatbots', description: 'Developer AI search', favicon: 'https://www.google.com/s2/favicons?domain=phind.com&sz=64' },
      { id: '216', url: 'https://www.forefront.ai', name: 'Forefront', category: 'chatbots', description: 'GPT-4 chat interface', favicon: 'https://www.google.com/s2/favicons?domain=forefront.ai&sz=64' },
      { id: '217', url: 'https://deepseek.com', name: 'DeepSeek', category: 'chatbots', description: 'Chinese AI chatbot', favicon: 'https://www.google.com/s2/favicons?domain=deepseek.com&sz=64' },
      { id: '218', url: 'https://www.kuki.ai', name: 'Kuki', category: 'chatbots', description: 'Award-winning chatbot', favicon: 'https://www.google.com/s2/favicons?domain=kuki.ai&sz=64' },
      { id: '219', url: 'https://www.inflection.ai', name: 'Inflection', category: 'chatbots', description: 'Personal AI company', favicon: 'https://www.google.com/s2/favicons?domain=inflection.ai&sz=64' },

      // ============ MULTI-LLM PLATFORMS (18 sites) ============
      { id: '220', url: 'https://poe.com', name: 'Poe', category: 'multi-llm', description: 'Access multiple AI models', favicon: 'https://www.google.com/s2/favicons?domain=poe.com&sz=64' },
      { id: '221', url: 'https://chat.lmsys.org', name: 'LMSYS Chat', category: 'multi-llm', description: 'Compare LLMs side-by-side', favicon: 'https://www.google.com/s2/favicons?domain=lmsys.org&sz=64' },
      { id: '222', url: 'https://www.together.ai', name: 'Together AI', category: 'multi-llm', description: 'Run open source models', favicon: 'https://www.google.com/s2/favicons?domain=together.ai&sz=64' },
      { id: '223', url: 'https://openrouter.ai', name: 'OpenRouter', category: 'multi-llm', description: 'Unified API for all LLMs', favicon: 'https://www.google.com/s2/favicons?domain=openrouter.ai&sz=64' },
      { id: '224', url: 'https://www.fireworks.ai', name: 'Fireworks AI', category: 'multi-llm', description: 'Fast model inference', favicon: 'https://www.google.com/s2/favicons?domain=fireworks.ai&sz=64' },
      { id: '225', url: 'https://www.anyscale.com', name: 'Anyscale', category: 'multi-llm', description: 'Scale AI workloads', favicon: 'https://www.google.com/s2/favicons?domain=anyscale.com&sz=64' },
      { id: '226', url: 'https://replicate.com', name: 'Replicate', category: 'multi-llm', description: 'Run ML models in cloud', favicon: 'https://www.google.com/s2/favicons?domain=replicate.com&sz=64' },
      { id: '227', url: 'https://www.baseten.co', name: 'Baseten', category: 'multi-llm', description: 'ML model deployment', favicon: 'https://www.google.com/s2/favicons?domain=baseten.co&sz=64' },
      { id: '228', url: 'https://www.modal.com', name: 'Modal', category: 'multi-llm', description: 'Run code in the cloud', favicon: 'https://www.google.com/s2/favicons?domain=modal.com&sz=64' },
      { id: '229', url: 'https://deepinfra.com', name: 'DeepInfra', category: 'multi-llm', description: 'Serverless AI inference', favicon: 'https://www.google.com/s2/favicons?domain=deepinfra.com&sz=64' },
      { id: '230', url: 'https://www.lepton.ai', name: 'Lepton AI', category: 'multi-llm', description: 'AI application platform', favicon: 'https://www.google.com/s2/favicons?domain=lepton.ai&sz=64' },
      { id: '231', url: 'https://nat.dev', name: 'Nat.dev', category: 'multi-llm', description: 'Compare LLM outputs', favicon: 'https://www.google.com/s2/favicons?domain=nat.dev&sz=64' },
      { id: '232', url: 'https://www.cerebras.ai', name: 'Cerebras', category: 'multi-llm', description: 'Fastest AI inference', favicon: 'https://www.google.com/s2/favicons?domain=cerebras.ai&sz=64' },
      { id: '233', url: 'https://console.groq.com', name: 'Groq Console', category: 'multi-llm', description: 'LPU cloud platform', favicon: 'https://www.google.com/s2/favicons?domain=groq.com&sz=64' },
      { id: '234', url: 'https://www.sambanova.ai', name: 'SambaNova', category: 'multi-llm', description: 'Enterprise AI platform', favicon: 'https://www.google.com/s2/favicons?domain=sambanova.ai&sz=64' },
      { id: '235', url: 'https://ollama.com', name: 'Ollama', category: 'multi-llm', description: 'Run LLMs locally', favicon: 'https://www.google.com/s2/favicons?domain=ollama.com&sz=64' },
      { id: '236', url: 'https://lmstudio.ai', name: 'LM Studio', category: 'multi-llm', description: 'Local LLM desktop app', favicon: 'https://www.google.com/s2/favicons?domain=lmstudio.ai&sz=64' },
      { id: '237', url: 'https://www.jan.ai', name: 'Jan', category: 'multi-llm', description: 'Open source ChatGPT alt', favicon: 'https://www.google.com/s2/favicons?domain=jan.ai&sz=64' },

      // ============ AGENTIC AI (25 sites) ============
      { id: '240', url: 'https://www.lovart.ai', name: 'Lovart', category: 'agentic', description: 'AI design agent', favicon: 'https://www.google.com/s2/favicons?domain=lovart.ai&sz=64' },
      { id: '241', url: 'https://www.genspark.ai', name: 'Genspark', category: 'agentic', description: 'AI agent search engine', favicon: 'https://www.google.com/s2/favicons?domain=genspark.ai&sz=64' },
      { id: '242', url: 'https://www.manus.im', name: 'Manus', category: 'agentic', description: 'General AI agent', favicon: 'https://www.google.com/s2/favicons?domain=manus.im&sz=64' },
      { id: '243', url: 'https://www.devin.ai', name: 'Devin', category: 'agentic', description: 'AI software engineer', favicon: 'https://www.google.com/s2/favicons?domain=devin.ai&sz=64' },
      { id: '244', url: 'https://www.cognition.ai', name: 'Cognition', category: 'agentic', description: 'Devin creator company', favicon: 'https://www.google.com/s2/favicons?domain=cognition.ai&sz=64' },
      { id: '245', url: 'https://www.multion.ai', name: 'MultiOn', category: 'agentic', description: 'Browser AI agent', favicon: 'https://www.google.com/s2/favicons?domain=multion.ai&sz=64' },
      { id: '246', url: 'https://www.adept.ai', name: 'Adept', category: 'agentic', description: 'Action-based AI agent', favicon: 'https://www.google.com/s2/favicons?domain=adept.ai&sz=64' },
      { id: '247', url: 'https://www.induced.ai', name: 'Induced AI', category: 'agentic', description: 'Browser automation agent', favicon: 'https://www.google.com/s2/favicons?domain=induced.ai&sz=64' },
      { id: '248', url: 'https://www.hyperwriteai.com', name: 'HyperWrite', category: 'agentic', description: 'Personal AI assistant', favicon: 'https://www.google.com/s2/favicons?domain=hyperwriteai.com&sz=64' },
      { id: '249', url: 'https://www.lindy.ai', name: 'Lindy', category: 'agentic', description: 'AI employee builder', favicon: 'https://www.google.com/s2/favicons?domain=lindy.ai&sz=64' },
      { id: '250', url: 'https://www.agent.ai', name: 'Agent.ai', category: 'agentic', description: 'AI agent marketplace', favicon: 'https://www.google.com/s2/favicons?domain=agent.ai&sz=64' },
      { id: '251', url: 'https://www.axiom.ai', name: 'Axiom', category: 'agentic', description: 'Browser automation', favicon: 'https://www.google.com/s2/favicons?domain=axiom.ai&sz=64' },
      { id: '252', url: 'https://www.bardeen.ai', name: 'Bardeen', category: 'agentic', description: 'Workflow automation', favicon: 'https://www.google.com/s2/favicons?domain=bardeen.ai&sz=64' },
      { id: '253', url: 'https://www.taskade.com', name: 'Taskade', category: 'agentic', description: 'AI agents for teams', favicon: 'https://www.google.com/s2/favicons?domain=taskade.com&sz=64' },
      { id: '254', url: 'https://www.beamlit.com', name: 'Beamlit', category: 'agentic', description: 'AI agent platform', favicon: 'https://www.google.com/s2/favicons?domain=beamlit.com&sz=64' },
      { id: '255', url: 'https://www.mindsdb.com', name: 'MindsDB', category: 'agentic', description: 'AI agents for databases', favicon: 'https://www.google.com/s2/favicons?domain=mindsdb.com&sz=64' },
      { id: '256', url: 'https://www.e2b.dev', name: 'E2B', category: 'agentic', description: 'Code interpreter sandbox', favicon: 'https://www.google.com/s2/favicons?domain=e2b.dev&sz=64' },
      { id: '257', url: 'https://www.composio.dev', name: 'Composio', category: 'agentic', description: 'Agent tool integration', favicon: 'https://www.google.com/s2/favicons?domain=composio.dev&sz=64' },
      { id: '258', url: 'https://www.browserbase.com', name: 'Browserbase', category: 'agentic', description: 'Headless browser for AI', favicon: 'https://www.google.com/s2/favicons?domain=browserbase.com&sz=64' },
      { id: '259', url: 'https://www.agentops.ai', name: 'AgentOps', category: 'agentic', description: 'Agent observability', favicon: 'https://www.google.com/s2/favicons?domain=agentops.ai&sz=64' },
      { id: '260', url: 'https://www.wordware.ai', name: 'Wordware', category: 'agentic', description: 'AI agent IDE', favicon: 'https://www.google.com/s2/favicons?domain=wordware.ai&sz=64' },
      { id: '261', url: 'https://www.stack-ai.com', name: 'Stack AI', category: 'agentic', description: 'Enterprise AI agents', favicon: 'https://www.google.com/s2/favicons?domain=stack-ai.com&sz=64' },
      { id: '262', url: 'https://www.levity.ai', name: 'Levity', category: 'agentic', description: 'No-code AI workflows', favicon: 'https://www.google.com/s2/favicons?domain=levity.ai&sz=64' },
      { id: '263', url: 'https://www.vectara.com', name: 'Vectara', category: 'agentic', description: 'RAG-as-a-service', favicon: 'https://www.google.com/s2/favicons?domain=vectara.com&sz=64' },
      { id: '264', url: 'https://www.fixie.ai', name: 'Fixie', category: 'agentic', description: 'Conversational AI agents', favicon: 'https://www.google.com/s2/favicons?domain=fixie.ai&sz=64' },

      // ============ WRITING AI (25 sites) ============
      { id: '300', url: 'https://www.sudowrite.com', name: 'Sudowrite', category: 'writing', description: 'AI fiction writing partner', favicon: 'https://www.google.com/s2/favicons?domain=sudowrite.com&sz=64' },
      { id: '301', url: 'https://www.jasper.ai', name: 'Jasper', category: 'writing', description: 'AI marketing copywriter', favicon: 'https://www.google.com/s2/favicons?domain=jasper.ai&sz=64' },
      { id: '302', url: 'https://www.copy.ai', name: 'Copy.ai', category: 'writing', description: 'AI copywriting tool', favicon: 'https://www.google.com/s2/favicons?domain=copy.ai&sz=64' },
      { id: '303', url: 'https://www.writesonic.com', name: 'Writesonic', category: 'writing', description: 'AI content writer', favicon: 'https://www.google.com/s2/favicons?domain=writesonic.com&sz=64' },
      { id: '304', url: 'https://www.rytr.me', name: 'Rytr', category: 'writing', description: 'AI writing assistant', favicon: 'https://www.google.com/s2/favicons?domain=rytr.me&sz=64' },
      { id: '305', url: 'https://www.grammarly.com', name: 'Grammarly', category: 'writing', description: 'AI grammar & writing', favicon: 'https://www.google.com/s2/favicons?domain=grammarly.com&sz=64' },
      { id: '306', url: 'https://www.wordtune.com', name: 'Wordtune', category: 'writing', description: 'AI rewriting tool', favicon: 'https://www.google.com/s2/favicons?domain=wordtune.com&sz=64' },
      { id: '307', url: 'https://www.quillbot.com', name: 'QuillBot', category: 'writing', description: 'AI paraphrasing tool', favicon: 'https://www.google.com/s2/favicons?domain=quillbot.com&sz=64' },
      { id: '308', url: 'https://www.novelai.net', name: 'NovelAI', category: 'writing', description: 'AI storytelling', favicon: 'https://www.google.com/s2/favicons?domain=novelai.net&sz=64' },
      { id: '309', url: 'https://www.shortlyai.com', name: 'ShortlyAI', category: 'writing', description: 'AI story writer', favicon: 'https://www.google.com/s2/favicons?domain=shortlyai.com&sz=64' },
      { id: '310', url: 'https://www.anyword.com', name: 'Anyword', category: 'writing', description: 'AI copywriting platform', favicon: 'https://www.google.com/s2/favicons?domain=anyword.com&sz=64' },
      { id: '311', url: 'https://www.peppertype.ai', name: 'Peppertype', category: 'writing', description: 'AI content assistant', favicon: 'https://www.google.com/s2/favicons?domain=peppertype.ai&sz=64' },
      { id: '312', url: 'https://www.contentbot.ai', name: 'ContentBot', category: 'writing', description: 'AI content automation', favicon: 'https://www.google.com/s2/favicons?domain=contentbot.ai&sz=64' },
      { id: '313', url: 'https://www.closerscopy.com', name: 'ClosersCopy', category: 'writing', description: 'Sales copywriting AI', favicon: 'https://www.google.com/s2/favicons?domain=closerscopy.com&sz=64' },
      { id: '314', url: 'https://www.longshot.ai', name: 'LongShot AI', category: 'writing', description: 'Long-form content AI', favicon: 'https://www.google.com/s2/favicons?domain=longshot.ai&sz=64' },
      { id: '315', url: 'https://www.frase.io', name: 'Frase', category: 'writing', description: 'SEO content optimization', favicon: 'https://www.google.com/s2/favicons?domain=frase.io&sz=64' },
      { id: '316', url: 'https://www.surfer.com', name: 'Surfer SEO', category: 'writing', description: 'SEO writing assistant', favicon: 'https://www.google.com/s2/favicons?domain=surfer.com&sz=64' },
      { id: '317', url: 'https://www.clearscope.io', name: 'Clearscope', category: 'writing', description: 'Content optimization', favicon: 'https://www.google.com/s2/favicons?domain=clearscope.io&sz=64' },
      { id: '318', url: 'https://www.hyperwriteai.com', name: 'HyperWrite', category: 'writing', description: 'Personal AI writer', favicon: 'https://www.google.com/s2/favicons?domain=hyperwriteai.com&sz=64' },
      { id: '319', url: 'https://www.textcortex.com', name: 'TextCortex', category: 'writing', description: 'AI writing companion', favicon: 'https://www.google.com/s2/favicons?domain=textcortex.com&sz=64' },
      { id: '320', url: 'https://www.lex.page', name: 'Lex', category: 'writing', description: 'AI word processor', favicon: 'https://www.google.com/s2/favicons?domain=lex.page&sz=64' },
      { id: '321', url: 'https://www.moonbeam.ai', name: 'Moonbeam', category: 'writing', description: 'AI long-form writing', favicon: 'https://www.google.com/s2/favicons?domain=moonbeam.ai&sz=64' },
      { id: '322', url: 'https://www.jenni.ai', name: 'Jenni AI', category: 'writing', description: 'AI research writing', favicon: 'https://www.google.com/s2/favicons?domain=jenni.ai&sz=64' },
      { id: '323', url: 'https://www.kickresume.com', name: 'Kickresume', category: 'writing', description: 'AI resume builder', favicon: 'https://www.google.com/s2/favicons?domain=kickresume.com&sz=64' },
      { id: '324', url: 'https://www.tome.app', name: 'Tome', category: 'writing', description: 'AI storytelling format', favicon: 'https://www.google.com/s2/favicons?domain=tome.app&sz=64' },

      // ============ DESIGN AI (25 sites) ============
      { id: '330', url: 'https://gamma.app', name: 'Gamma', category: 'design-ai', description: 'AI presentations & docs', favicon: 'https://www.google.com/s2/favicons?domain=gamma.app&sz=64' },
      { id: '331', url: 'https://www.beautiful.ai', name: 'Beautiful.ai', category: 'design-ai', description: 'AI presentation maker', favicon: 'https://www.google.com/s2/favicons?domain=beautiful.ai&sz=64' },
      { id: '332', url: 'https://www.tome.app', name: 'Tome', category: 'design-ai', description: 'AI storytelling slides', favicon: 'https://www.google.com/s2/favicons?domain=tome.app&sz=64' },
      { id: '333', url: 'https://www.designs.ai', name: 'Designs.ai', category: 'design-ai', description: 'AI design suite', favicon: 'https://www.google.com/s2/favicons?domain=designs.ai&sz=64' },
      { id: '334', url: 'https://www.uizard.io', name: 'Uizard', category: 'design-ai', description: 'AI UI design tool', favicon: 'https://www.google.com/s2/favicons?domain=uizard.io&sz=64' },
      { id: '335', url: 'https://www.looka.com', name: 'Looka', category: 'design-ai', description: 'AI logo maker', favicon: 'https://www.google.com/s2/favicons?domain=looka.com&sz=64' },
      { id: '336', url: 'https://www.brandmark.io', name: 'Brandmark', category: 'design-ai', description: 'AI brand identity', favicon: 'https://www.google.com/s2/favicons?domain=brandmark.io&sz=64' },
      { id: '337', url: 'https://www.logopony.com', name: 'Logopony', category: 'design-ai', description: 'AI logo generator', favicon: 'https://www.google.com/s2/favicons?domain=logopony.com&sz=64' },
      { id: '338', url: 'https://www.brandcrowd.com', name: 'BrandCrowd', category: 'design-ai', description: 'AI logo & branding', favicon: 'https://www.google.com/s2/favicons?domain=brandcrowd.com&sz=64' },
      { id: '339', url: 'https://www.hatchful.shopify.com', name: 'Hatchful', category: 'design-ai', description: 'Shopify logo maker', favicon: 'https://www.google.com/s2/favicons?domain=shopify.com&sz=64' },
      { id: '340', url: 'https://www.remove.bg', name: 'Remove.bg', category: 'design-ai', description: 'AI background removal', favicon: 'https://www.google.com/s2/favicons?domain=remove.bg&sz=64' },
      { id: '341', url: 'https://www.photoroom.com', name: 'PhotoRoom', category: 'design-ai', description: 'AI photo editor', favicon: 'https://www.google.com/s2/favicons?domain=photoroom.com&sz=64' },
      { id: '342', url: 'https://www.cleanup.pictures', name: 'Cleanup.pictures', category: 'design-ai', description: 'AI object removal', favicon: 'https://www.google.com/s2/favicons?domain=cleanup.pictures&sz=64' },
      { id: '343', url: 'https://www.vectorizer.ai', name: 'Vectorizer.ai', category: 'design-ai', description: 'AI image to vector', favicon: 'https://www.google.com/s2/favicons?domain=vectorizer.ai&sz=64' },
      { id: '344', url: 'https://www.magician.design', name: 'Magician', category: 'design-ai', description: 'AI Figma plugin', favicon: 'https://www.google.com/s2/favicons?domain=magician.design&sz=64' },
      { id: '345', url: 'https://www.galileo.ai', name: 'Galileo AI', category: 'design-ai', description: 'AI UI generation', favicon: 'https://www.google.com/s2/favicons?domain=galileo.ai&sz=64' },
      { id: '346', url: 'https://www.khroma.co', name: 'Khroma', category: 'design-ai', description: 'AI color palette', favicon: 'https://www.google.com/s2/favicons?domain=khroma.co&sz=64' },
      { id: '347', url: 'https://www.fontjoy.com', name: 'Fontjoy', category: 'design-ai', description: 'AI font pairing', favicon: 'https://www.google.com/s2/favicons?domain=fontjoy.com&sz=64' },
      { id: '348', url: 'https://www.colormind.io', name: 'Colormind', category: 'design-ai', description: 'AI color schemes', favicon: 'https://www.google.com/s2/favicons?domain=colormind.io&sz=64' },
      { id: '349', url: 'https://www.autodraw.com', name: 'AutoDraw', category: 'design-ai', description: 'Google AI drawing', favicon: 'https://www.google.com/s2/favicons?domain=autodraw.com&sz=64' },
      { id: '350', url: 'https://www.diagram.com', name: 'Diagram', category: 'design-ai', description: 'AI design tools', favicon: 'https://www.google.com/s2/favicons?domain=diagram.com&sz=64' },
      { id: '351', url: 'https://www.vizcom.ai', name: 'Vizcom', category: 'design-ai', description: 'AI sketch to render', favicon: 'https://www.google.com/s2/favicons?domain=vizcom.ai&sz=64' },
      { id: '352', url: 'https://www.booth.ai', name: 'Booth.ai', category: 'design-ai', description: 'AI product photos', favicon: 'https://www.google.com/s2/favicons?domain=booth.ai&sz=64' },
      { id: '353', url: 'https://www.flair.ai', name: 'Flair AI', category: 'design-ai', description: 'AI product photography', favicon: 'https://www.google.com/s2/favicons?domain=flair.ai&sz=64' },
      { id: '354', url: 'https://www.mokker.ai', name: 'Mokker', category: 'design-ai', description: 'AI product backgrounds', favicon: 'https://www.google.com/s2/favicons?domain=mokker.ai&sz=64' },

      // ============ AUDIO AI (20 sites) ============
      { id: '360', url: 'https://elevenlabs.io', name: 'ElevenLabs', category: 'audio', description: 'AI voice synthesis', favicon: 'https://www.google.com/s2/favicons?domain=elevenlabs.io&sz=64' },
      { id: '361', url: 'https://www.descript.com', name: 'Descript', category: 'audio', description: 'AI audio/video editor', favicon: 'https://www.google.com/s2/favicons?domain=descript.com&sz=64' },
      { id: '362', url: 'https://www.resemble.ai', name: 'Resemble AI', category: 'audio', description: 'AI voice cloning', favicon: 'https://www.google.com/s2/favicons?domain=resemble.ai&sz=64' },
      { id: '363', url: 'https://www.play.ht', name: 'Play.ht', category: 'audio', description: 'AI text to speech', favicon: 'https://www.google.com/s2/favicons?domain=play.ht&sz=64' },
      { id: '364', url: 'https://www.murf.ai', name: 'Murf AI', category: 'audio', description: 'AI voiceover studio', favicon: 'https://www.google.com/s2/favicons?domain=murf.ai&sz=64' },
      { id: '365', url: 'https://www.wellsaidlabs.com', name: 'WellSaid Labs', category: 'audio', description: 'Enterprise AI voice', favicon: 'https://www.google.com/s2/favicons?domain=wellsaidlabs.com&sz=64' },
      { id: '366', url: 'https://www.speechify.com', name: 'Speechify', category: 'audio', description: 'AI text to speech', favicon: 'https://www.google.com/s2/favicons?domain=speechify.com&sz=64' },
      { id: '367', url: 'https://www.lovo.ai', name: 'LOVO AI', category: 'audio', description: 'AI voice generator', favicon: 'https://www.google.com/s2/favicons?domain=lovo.ai&sz=64' },
      { id: '368', url: 'https://www.listnr.tech', name: 'Listnr', category: 'audio', description: 'AI podcast voices', favicon: 'https://www.google.com/s2/favicons?domain=listnr.tech&sz=64' },
      { id: '369', url: 'https://www.voicemod.net', name: 'Voicemod', category: 'audio', description: 'Real-time voice changer', favicon: 'https://www.google.com/s2/favicons?domain=voicemod.net&sz=64' },
      { id: '370', url: 'https://www.respeecher.com', name: 'Respeecher', category: 'audio', description: 'Voice cloning tech', favicon: 'https://www.google.com/s2/favicons?domain=respeecher.com&sz=64' },
      { id: '371', url: 'https://podcast.adobe.com', name: 'Adobe Podcast', category: 'audio', description: 'AI audio enhancement', favicon: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=64' },
      { id: '372', url: 'https://www.cleanvoice.ai', name: 'Cleanvoice', category: 'audio', description: 'AI podcast cleaner', favicon: 'https://www.google.com/s2/favicons?domain=cleanvoice.ai&sz=64' },
      { id: '373', url: 'https://www.podcastle.ai', name: 'Podcastle', category: 'audio', description: 'AI podcast studio', favicon: 'https://www.google.com/s2/favicons?domain=podcastle.ai&sz=64' },
      { id: '374', url: 'https://www.auphonic.com', name: 'Auphonic', category: 'audio', description: 'Auto audio post-production', favicon: 'https://www.google.com/s2/favicons?domain=auphonic.com&sz=64' },
      { id: '375', url: 'https://www.krisp.ai', name: 'Krisp', category: 'audio', description: 'AI noise cancellation', favicon: 'https://www.google.com/s2/favicons?domain=krisp.ai&sz=64' },
      { id: '376', url: 'https://www.audo.ai', name: 'Audo Studio', category: 'audio', description: 'AI audio cleanup', favicon: 'https://www.google.com/s2/favicons?domain=audo.ai&sz=64' },
      { id: '377', url: 'https://www.altered.ai', name: 'Altered', category: 'audio', description: 'AI voice editor', favicon: 'https://www.google.com/s2/favicons?domain=altered.ai&sz=64' },
      { id: '378', url: 'https://www.assemblyai.com', name: 'AssemblyAI', category: 'audio', description: 'AI transcription API', favicon: 'https://www.google.com/s2/favicons?domain=assemblyai.com&sz=64' },
      { id: '379', url: 'https://www.otter.ai', name: 'Otter.ai', category: 'audio', description: 'AI meeting notes', favicon: 'https://www.google.com/s2/favicons?domain=otter.ai&sz=64' },

      // ============ PRODUCTIVITY AI (20 sites) ============
      { id: '380', url: 'https://www.notion.so/product/ai', name: 'Notion AI', category: 'productivity', description: 'AI workspace assistant', favicon: 'https://www.google.com/s2/favicons?domain=notion.so&sz=64' },
      { id: '381', url: 'https://www.mem.ai', name: 'Mem', category: 'productivity', description: 'AI-powered notes', favicon: 'https://www.google.com/s2/favicons?domain=mem.ai&sz=64' },
      { id: '382', url: 'https://www.craft.do', name: 'Craft', category: 'productivity', description: 'AI docs & notes', favicon: 'https://www.google.com/s2/favicons?domain=craft.do&sz=64' },
      { id: '383', url: 'https://www.taskade.com', name: 'Taskade', category: 'productivity', description: 'AI productivity suite', favicon: 'https://www.google.com/s2/favicons?domain=taskade.com&sz=64' },
      { id: '384', url: 'https://www.clickup.com/ai', name: 'ClickUp AI', category: 'productivity', description: 'AI project management', favicon: 'https://www.google.com/s2/favicons?domain=clickup.com&sz=64' },
      { id: '385', url: 'https://www.reclaim.ai', name: 'Reclaim', category: 'productivity', description: 'AI calendar scheduling', favicon: 'https://www.google.com/s2/favicons?domain=reclaim.ai&sz=64' },
      { id: '386', url: 'https://www.motion.com', name: 'Motion', category: 'productivity', description: 'AI task planner', favicon: 'https://www.google.com/s2/favicons?domain=motion.com&sz=64' },
      { id: '387', url: 'https://www.clockwise.com', name: 'Clockwise', category: 'productivity', description: 'AI time management', favicon: 'https://www.google.com/s2/favicons?domain=clockwise.com&sz=64' },
      { id: '388', url: 'https://www.superhuman.com', name: 'Superhuman', category: 'productivity', description: 'AI email client', favicon: 'https://www.google.com/s2/favicons?domain=superhuman.com&sz=64' },
      { id: '389', url: 'https://www.shortwave.com', name: 'Shortwave', category: 'productivity', description: 'AI email assistant', favicon: 'https://www.google.com/s2/favicons?domain=shortwave.com&sz=64' },
      { id: '390', url: 'https://www.sanebox.com', name: 'SaneBox', category: 'productivity', description: 'AI email filtering', favicon: 'https://www.google.com/s2/favicons?domain=sanebox.com&sz=64' },
      { id: '391', url: 'https://www.magical.so', name: 'Magical', category: 'productivity', description: 'AI text expander', favicon: 'https://www.google.com/s2/favicons?domain=magical.so&sz=64' },
      { id: '392', url: 'https://www.tldv.io', name: 'tl;dv', category: 'productivity', description: 'AI meeting recorder', favicon: 'https://www.google.com/s2/favicons?domain=tldv.io&sz=64' },
      { id: '393', url: 'https://www.fireflies.ai', name: 'Fireflies', category: 'productivity', description: 'AI meeting assistant', favicon: 'https://www.google.com/s2/favicons?domain=fireflies.ai&sz=64' },
      { id: '394', url: 'https://www.read.ai', name: 'Read AI', category: 'productivity', description: 'AI meeting summaries', favicon: 'https://www.google.com/s2/favicons?domain=read.ai&sz=64' },
      { id: '395', url: 'https://www.granola.so', name: 'Granola', category: 'productivity', description: 'AI notepad for meetings', favicon: 'https://www.google.com/s2/favicons?domain=granola.so&sz=64' },
      { id: '396', url: 'https://www.fathom.video', name: 'Fathom', category: 'productivity', description: 'AI meeting recorder', favicon: 'https://www.google.com/s2/favicons?domain=fathom.video&sz=64' },
      { id: '397', url: 'https://www.krisp.ai', name: 'Krisp', category: 'productivity', description: 'AI meeting assistant', favicon: 'https://www.google.com/s2/favicons?domain=krisp.ai&sz=64' },
      { id: '398', url: 'https://www.zapier.com/ai', name: 'Zapier AI', category: 'productivity', description: 'AI automation', favicon: 'https://www.google.com/s2/favicons?domain=zapier.com&sz=64' },
      { id: '399', url: 'https://www.make.com', name: 'Make', category: 'productivity', description: 'Visual automation', favicon: 'https://www.google.com/s2/favicons?domain=make.com&sz=64' },

      // ============ RESEARCH AI (20 sites) ============
      { id: '400', url: 'https://www.semanticscholar.org', name: 'Semantic Scholar', category: 'research', description: 'AI research search', favicon: 'https://www.google.com/s2/favicons?domain=semanticscholar.org&sz=64' },
      { id: '401', url: 'https://www.connectedpapers.com', name: 'Connected Papers', category: 'research', description: 'Visual paper explorer', favicon: 'https://www.google.com/s2/favicons?domain=connectedpapers.com&sz=64' },
      { id: '402', url: 'https://www.elicit.org', name: 'Elicit', category: 'research', description: 'AI research assistant', favicon: 'https://www.google.com/s2/favicons?domain=elicit.org&sz=64' },
      { id: '403', url: 'https://www.consensus.app', name: 'Consensus', category: 'research', description: 'AI research answers', favicon: 'https://www.google.com/s2/favicons?domain=consensus.app&sz=64' },
      { id: '404', url: 'https://www.scite.ai', name: 'Scite', category: 'research', description: 'AI citation analysis', favicon: 'https://www.google.com/s2/favicons?domain=scite.ai&sz=64' },
      { id: '405', url: 'https://www.scholarcy.com', name: 'Scholarcy', category: 'research', description: 'AI paper summarizer', favicon: 'https://www.google.com/s2/favicons?domain=scholarcy.com&sz=64' },
      { id: '406', url: 'https://www.explainpaper.com', name: 'Explainpaper', category: 'research', description: 'AI paper explainer', favicon: 'https://www.google.com/s2/favicons?domain=explainpaper.com&sz=64' },
      { id: '407', url: 'https://www.paperswithcode.com', name: 'Papers With Code', category: 'research', description: 'ML papers & code', favicon: 'https://www.google.com/s2/favicons?domain=paperswithcode.com&sz=64' },
      { id: '408', url: 'https://www.chatpdf.com', name: 'ChatPDF', category: 'research', description: 'Chat with PDFs', favicon: 'https://www.google.com/s2/favicons?domain=chatpdf.com&sz=64' },
      { id: '409', url: 'https://www.humata.ai', name: 'Humata', category: 'research', description: 'AI file analysis', favicon: 'https://www.google.com/s2/favicons?domain=humata.ai&sz=64' },
      { id: '410', url: 'https://www.typeset.io', name: 'SciSpace', category: 'research', description: 'AI research platform', favicon: 'https://www.google.com/s2/favicons?domain=typeset.io&sz=64' },
      { id: '411', url: 'https://www.researchrabbit.ai', name: 'Research Rabbit', category: 'research', description: 'AI paper discovery', favicon: 'https://www.google.com/s2/favicons?domain=researchrabbit.ai&sz=64' },
      { id: '412', url: 'https://www.iris.ai', name: 'Iris AI', category: 'research', description: 'AI research workspace', favicon: 'https://www.google.com/s2/favicons?domain=iris.ai&sz=64' },
      { id: '413', url: 'https://www.litmaps.com', name: 'Litmaps', category: 'research', description: 'Literature mapping', favicon: 'https://www.google.com/s2/favicons?domain=litmaps.com&sz=64' },
      { id: '414', url: 'https://www.inciteful.xyz', name: 'Inciteful', category: 'research', description: 'Citation network analysis', favicon: 'https://www.google.com/s2/favicons?domain=inciteful.xyz&sz=64' },
      { id: '415', url: 'https://www.lateral.io', name: 'Lateral', category: 'research', description: 'AI document analysis', favicon: 'https://www.google.com/s2/favicons?domain=lateral.io&sz=64' },
      { id: '416', url: 'https://www.genei.io', name: 'Genei', category: 'research', description: 'AI research summarizer', favicon: 'https://www.google.com/s2/favicons?domain=genei.io&sz=64' },
      { id: '417', url: 'https://www.glasp.co', name: 'Glasp', category: 'research', description: 'Social web highlighter', favicon: 'https://www.google.com/s2/favicons?domain=glasp.co&sz=64' },
      { id: '418', url: 'https://www.readwise.io', name: 'Readwise', category: 'research', description: 'Reading highlights sync', favicon: 'https://www.google.com/s2/favicons?domain=readwise.io&sz=64' },
      { id: '419', url: 'https://www.mendeley.com', name: 'Mendeley', category: 'research', description: 'Reference manager', favicon: 'https://www.google.com/s2/favicons?domain=mendeley.com&sz=64' },

      // ============ DESIGN (15 sites) ============
      { id: '1', url: 'https://www.figma.com', name: 'Figma', category: 'design', description: 'Collaborative interface design tool', favicon: 'https://www.google.com/s2/favicons?domain=figma.com&sz=64' },
      { id: '2', url: 'https://www.canva.com', name: 'Canva', category: 'design', description: 'Online graphic design platform', favicon: 'https://www.google.com/s2/favicons?domain=canva.com&sz=64' },
      { id: '3', url: 'https://www.framer.com', name: 'Framer', category: 'design', description: 'Web design and publishing platform', favicon: 'https://www.google.com/s2/favicons?domain=framer.com&sz=64' },
      { id: '4', url: 'https://webflow.com', name: 'Webflow', category: 'design', description: 'Visual web development platform', favicon: 'https://www.google.com/s2/favicons?domain=webflow.com&sz=64' },
      { id: '5', url: 'https://spline.design', name: 'Spline', category: 'design', description: '3D design tool for the web', favicon: 'https://www.google.com/s2/favicons?domain=spline.design&sz=64' },
      { id: '6', url: 'https://www.sketch.com', name: 'Sketch', category: 'design', description: 'Mac design toolkit', favicon: 'https://www.google.com/s2/favicons?domain=sketch.com&sz=64' },
      { id: '7', url: 'https://penpot.app', name: 'Penpot', category: 'design', description: 'Open source design platform', favicon: 'https://www.google.com/s2/favicons?domain=penpot.app&sz=64' },
      { id: '8', url: 'https://www.adobe.com/products/xd.html', name: 'Adobe XD', category: 'design', description: 'UI/UX design tool', favicon: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=64' },
      { id: '9', url: 'https://www.invisionapp.com', name: 'InVision', category: 'design', description: 'Digital product design platform', favicon: 'https://www.google.com/s2/favicons?domain=invisionapp.com&sz=64' },
      { id: '100', url: 'https://www.protopie.io', name: 'ProtoPie', category: 'design', description: 'Advanced prototyping tool', favicon: 'https://www.google.com/s2/favicons?domain=protopie.io&sz=64' },
      { id: '101', url: 'https://www.principle.com', name: 'Principle', category: 'design', description: 'Animated UI design', favicon: 'https://www.google.com/s2/favicons?domain=principle.com&sz=64' },
      { id: '102', url: 'https://www.rive.app', name: 'Rive', category: 'design', description: 'Interactive animations', favicon: 'https://www.google.com/s2/favicons?domain=rive.app&sz=64' },
      { id: '103', url: 'https://www.lottiefiles.com', name: 'LottieFiles', category: 'design', description: 'Lottie animations platform', favicon: 'https://www.google.com/s2/favicons?domain=lottiefiles.com&sz=64' },
      { id: '104', url: 'https://www.zeplin.io', name: 'Zeplin', category: 'design', description: 'Design handoff tool', favicon: 'https://www.google.com/s2/favicons?domain=zeplin.io&sz=64' },
      { id: '105', url: 'https://www.magicpattern.design', name: 'MagicPattern', category: 'design', description: 'CSS background generator', favicon: 'https://www.google.com/s2/favicons?domain=magicpattern.design&sz=64' },

      // ============ AI IMAGE GENERATION (20 sites) ============
      { id: '10', url: 'https://www.midjourney.com', name: 'Midjourney', category: 'ai-image', description: 'AI art generator via Discord', favicon: 'https://www.google.com/s2/favicons?domain=midjourney.com&sz=64' },
      { id: '11', url: 'https://openai.com/dall-e-3', name: 'DALL-E 3', category: 'ai-image', description: 'OpenAI image generation', favicon: 'https://www.google.com/s2/favicons?domain=openai.com&sz=64' },
      { id: '12', url: 'https://leonardo.ai', name: 'Leonardo AI', category: 'ai-image', description: 'AI image generation for creators', favicon: 'https://www.google.com/s2/favicons?domain=leonardo.ai&sz=64' },
      { id: '13', url: 'https://stability.ai', name: 'Stability AI', category: 'ai-image', description: 'Stable Diffusion creator', favicon: 'https://www.google.com/s2/favicons?domain=stability.ai&sz=64' },
      { id: '14', url: 'https://ideogram.ai', name: 'Ideogram', category: 'ai-image', description: 'AI with perfect text rendering', favicon: 'https://www.google.com/s2/favicons?domain=ideogram.ai&sz=64' },
      { id: '15', url: 'https://krea.ai', name: 'Krea AI', category: 'ai-image', description: 'Real-time AI image generation', favicon: 'https://www.google.com/s2/favicons?domain=krea.ai&sz=64' },
      { id: '16', url: 'https://www.adobe.com/products/firefly.html', name: 'Adobe Firefly', category: 'ai-image', description: 'Adobe generative AI', favicon: 'https://www.google.com/s2/favicons?domain=adobe.com&sz=64' },
      { id: '17', url: 'https://playground.com', name: 'Playground', category: 'ai-image', description: 'Free AI image generator', favicon: 'https://www.google.com/s2/favicons?domain=playground.com&sz=64' },
      { id: '18', url: 'https://clipdrop.co', name: 'ClipDrop', category: 'ai-image', description: 'AI image editing suite', favicon: 'https://www.google.com/s2/favicons?domain=clipdrop.co&sz=64' },
      { id: '19', url: 'https://www.getimg.ai', name: 'getimg.ai', category: 'ai-image', description: 'AI image generation tools', favicon: 'https://www.google.com/s2/favicons?domain=getimg.ai&sz=64' },
      { id: '106', url: 'https://www.flux1.ai', name: 'Flux', category: 'ai-image', description: 'Black Forest Labs AI model', favicon: 'https://www.google.com/s2/favicons?domain=flux1.ai&sz=64' },
      { id: '107', url: 'https://openart.ai', name: 'OpenArt', category: 'ai-image', description: 'AI art generator & editor', favicon: 'https://www.google.com/s2/favicons?domain=openart.ai&sz=64' },
      { id: '108', url: 'https://www.seaart.ai', name: 'SeaArt', category: 'ai-image', description: 'Free AI art platform', favicon: 'https://www.google.com/s2/favicons?domain=seaart.ai&sz=64' },
      { id: '109', url: 'https://tensor.art', name: 'Tensor.Art', category: 'ai-image', description: 'AI model hosting & generation', favicon: 'https://www.google.com/s2/favicons?domain=tensor.art&sz=64' },
      { id: '110', url: 'https://civitai.com', name: 'Civitai', category: 'ai-image', description: 'AI model sharing community', favicon: 'https://www.google.com/s2/favicons?domain=civitai.com&sz=64' },
      { id: '111', url: 'https://www.nightcafe.studio', name: 'NightCafe', category: 'ai-image', description: 'AI art community', favicon: 'https://www.google.com/s2/favicons?domain=nightcafe.studio&sz=64' },
      { id: '112', url: 'https://lexica.art', name: 'Lexica', category: 'ai-image', description: 'Stable Diffusion search engine', favicon: 'https://www.google.com/s2/favicons?domain=lexica.art&sz=64' },
      { id: '113', url: 'https://picfinder.ai', name: 'PicFinder', category: 'ai-image', description: 'AI image search & generation', favicon: 'https://www.google.com/s2/favicons?domain=picfinder.ai&sz=64' },
      { id: '114', url: 'https://www.recraft.ai', name: 'Recraft', category: 'ai-image', description: 'Vector AI art generator', favicon: 'https://www.google.com/s2/favicons?domain=recraft.ai&sz=64' },
      { id: '115', url: 'https://designer.microsoft.com', name: 'MS Designer', category: 'ai-image', description: 'Microsoft AI design tool', favicon: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=64' },

      // ============ IMAGE TO VIDEO (15 sites) ============
      { id: '20', url: 'https://runwayml.com', name: 'Runway', category: 'image-video', description: 'Gen-3 Alpha video generation', favicon: 'https://www.google.com/s2/favicons?domain=runwayml.com&sz=64' },
      { id: '21', url: 'https://pika.art', name: 'Pika', category: 'image-video', description: 'AI video generator', favicon: 'https://www.google.com/s2/favicons?domain=pika.art&sz=64' },
      { id: '22', url: 'https://klingai.com', name: 'Kling AI', category: 'image-video', description: 'Kuaishou video AI', favicon: 'https://www.google.com/s2/favicons?domain=klingai.com&sz=64' },
      { id: '23', url: 'https://lumalabs.ai/dream-machine', name: 'Luma Dream Machine', category: 'image-video', description: 'Fast video generation', favicon: 'https://www.google.com/s2/favicons?domain=lumalabs.ai&sz=64' },
      { id: '24', url: 'https://www.synthesia.io', name: 'Synthesia', category: 'image-video', description: 'AI avatar videos', favicon: 'https://www.google.com/s2/favicons?domain=synthesia.io&sz=64' },
      { id: '25', url: 'https://www.genmo.ai', name: 'Genmo', category: 'image-video', description: 'Creative AI video', favicon: 'https://www.google.com/s2/favicons?domain=genmo.ai&sz=64' },
      { id: '26', url: 'https://haiper.ai', name: 'Haiper', category: 'image-video', description: 'Free AI video generator', favicon: 'https://www.google.com/s2/favicons?domain=haiper.ai&sz=64' },
      { id: '116', url: 'https://www.minimax.chat', name: 'MiniMax/Hailuo', category: 'image-video', description: 'Chinese video AI', favicon: 'https://www.google.com/s2/favicons?domain=minimax.chat&sz=64' },
      { id: '117', url: 'https://www.morph.studio', name: 'Morph Studio', category: 'image-video', description: 'AI video production', favicon: 'https://www.google.com/s2/favicons?domain=morph.studio&sz=64' },
      { id: '118', url: 'https://www.heygen.com', name: 'HeyGen', category: 'image-video', description: 'AI spokesperson videos', favicon: 'https://www.google.com/s2/favicons?domain=heygen.com&sz=64' },
      { id: '119', url: 'https://www.d-id.com', name: 'D-ID', category: 'image-video', description: 'AI talking head videos', favicon: 'https://www.google.com/s2/favicons?domain=d-id.com&sz=64' },
      { id: '120', url: 'https://www.vidu.com', name: 'Vidu', category: 'image-video', description: 'Chinese video AI model', favicon: 'https://www.google.com/s2/favicons?domain=vidu.com&sz=64' },
      { id: '121', url: 'https://pixverse.ai', name: 'PixVerse', category: 'image-video', description: 'AI video creation', favicon: 'https://www.google.com/s2/favicons?domain=pixverse.ai&sz=64' },
      { id: '122', url: 'https://www.assistive.chat', name: 'Assistive', category: 'image-video', description: 'AI video generator', favicon: 'https://www.google.com/s2/favicons?domain=assistive.chat&sz=64' },
      { id: '123', url: 'https://www.ltx.studio', name: 'LTX Studio', category: 'image-video', description: 'AI film production', favicon: 'https://www.google.com/s2/favicons?domain=ltx.studio&sz=64' },

      // ============ TEXT TO 3D (12 sites) ============
      { id: '30', url: 'https://www.meshy.ai', name: 'Meshy', category: 'text-3d', description: 'AI 3D model generator', favicon: 'https://www.google.com/s2/favicons?domain=meshy.ai&sz=64' },
      { id: '31', url: 'https://lumalabs.ai/genie', name: 'Luma Genie', category: 'text-3d', description: 'Text to 3D generation', favicon: 'https://www.google.com/s2/favicons?domain=lumalabs.ai&sz=64' },
      { id: '32', url: 'https://www.tripo3d.ai', name: 'Tripo AI', category: 'text-3d', description: 'AI 3D model creation', favicon: 'https://www.google.com/s2/favicons?domain=tripo3d.ai&sz=64' },
      { id: '33', url: 'https://www.kaedim3d.com', name: 'Kaedim', category: 'text-3d', description: 'Image to 3D models', favicon: 'https://www.google.com/s2/favicons?domain=kaedim3d.com&sz=64' },
      { id: '34', url: 'https://www.csm.ai', name: 'CSM AI', category: 'text-3d', description: '3D world generation', favicon: 'https://www.google.com/s2/favicons?domain=csm.ai&sz=64' },
      { id: '124', url: 'https://3d.nvidia.com', name: 'NVIDIA 3D', category: 'text-3d', description: 'NVIDIA 3D AI tools', favicon: 'https://www.google.com/s2/favicons?domain=nvidia.com&sz=64' },
      { id: '125', url: 'https://www.spline.design/ai', name: 'Spline AI', category: 'text-3d', description: 'AI-assisted 3D design', favicon: 'https://www.google.com/s2/favicons?domain=spline.design&sz=64' },
      { id: '126', url: 'https://www.masterpiece.studio', name: 'Masterpiece', category: 'text-3d', description: '3D creative suite', favicon: 'https://www.google.com/s2/favicons?domain=masterpiece.studio&sz=64' },
      { id: '127', url: 'https://www.3dfy.ai', name: '3DFY.ai', category: 'text-3d', description: 'Text/image to 3D', favicon: 'https://www.google.com/s2/favicons?domain=3dfy.ai&sz=64' },
      { id: '128', url: 'https://www.leiapix.com', name: 'LeiaPix', category: 'text-3d', description: '2D to 3D conversion', favicon: 'https://www.google.com/s2/favicons?domain=leiapix.com&sz=64' },
      { id: '129', url: 'https://skybox.blockadelabs.com', name: 'Skybox AI', category: 'text-3d', description: '360° world generator', favicon: 'https://www.google.com/s2/favicons?domain=blockadelabs.com&sz=64' },
      { id: '130', url: 'https://polycam.ai', name: 'Polycam', category: 'text-3d', description: '3D scanning & AI', favicon: 'https://www.google.com/s2/favicons?domain=polycam.ai&sz=64' },

      // ============ VIDEO EDITING (15 sites) ============
      { id: '40', url: 'https://www.capcut.com', name: 'CapCut', category: 'video', description: 'Free video editor', favicon: 'https://www.google.com/s2/favicons?domain=capcut.com&sz=64' },
      { id: '41', url: 'https://www.descript.com', name: 'Descript', category: 'video', description: 'AI video/podcast editor', favicon: 'https://www.google.com/s2/favicons?domain=descript.com&sz=64' },
      { id: '42', url: 'https://elevenlabs.io', name: 'ElevenLabs', category: 'video', description: 'AI voice generation', favicon: 'https://www.google.com/s2/favicons?domain=elevenlabs.io&sz=64' },
      { id: '43', url: 'https://www.opus.pro', name: 'Opus Clip', category: 'video', description: 'AI video repurposing', favicon: 'https://www.google.com/s2/favicons?domain=opus.pro&sz=64' },
      { id: '44', url: 'https://www.veed.io', name: 'VEED', category: 'video', description: 'Online video editor', favicon: 'https://www.google.com/s2/favicons?domain=veed.io&sz=64' },
      { id: '45', url: 'https://www.kapwing.com', name: 'Kapwing', category: 'video', description: 'Collaborative video editor', favicon: 'https://www.google.com/s2/favicons?domain=kapwing.com&sz=64' },
      { id: '131', url: 'https://www.invideo.io', name: 'InVideo', category: 'video', description: 'AI video creator', favicon: 'https://www.google.com/s2/favicons?domain=invideo.io&sz=64' },
      { id: '132', url: 'https://www.pictory.ai', name: 'Pictory', category: 'video', description: 'Text to video', favicon: 'https://www.google.com/s2/favicons?domain=pictory.ai&sz=64' },
      { id: '133', url: 'https://www.flexclip.com', name: 'FlexClip', category: 'video', description: 'Easy video maker', favicon: 'https://www.google.com/s2/favicons?domain=flexclip.com&sz=64' },
      { id: '134', url: 'https://www.clipchamp.com', name: 'Clipchamp', category: 'video', description: 'Microsoft video editor', favicon: 'https://www.google.com/s2/favicons?domain=clipchamp.com&sz=64' },
      { id: '135', url: 'https://www.topaz labs.com', name: 'Topaz Video AI', category: 'video', description: 'AI video upscaling', favicon: 'https://www.google.com/s2/favicons?domain=topazlabs.com&sz=64' },
      { id: '136', url: 'https://www.captions.ai', name: 'Captions', category: 'video', description: 'AI captions & editing', favicon: 'https://www.google.com/s2/favicons?domain=captions.ai&sz=64' },
      { id: '137', url: 'https://www.submagic.co', name: 'Submagic', category: 'video', description: 'AI captions for shorts', favicon: 'https://www.google.com/s2/favicons?domain=submagic.co&sz=64' },
      { id: '138', url: 'https://www.vizard.ai', name: 'Vizard', category: 'video', description: 'AI video repurposing', favicon: 'https://www.google.com/s2/favicons?domain=vizard.ai&sz=64' },
      { id: '139', url: 'https://www.remotion.dev', name: 'Remotion', category: 'video', description: 'Programmatic video', favicon: 'https://www.google.com/s2/favicons?domain=remotion.dev&sz=64' },

      // ============ ASSETS (18 sites) ============
      { id: '50', url: 'https://unsplash.com', name: 'Unsplash', category: 'assets', description: 'Free photos', favicon: 'https://www.google.com/s2/favicons?domain=unsplash.com&sz=64' },
      { id: '51', url: 'https://www.pexels.com', name: 'Pexels', category: 'assets', description: 'Free stock photos/videos', favicon: 'https://www.google.com/s2/favicons?domain=pexels.com&sz=64' },
      { id: '52', url: 'https://www.freepik.com', name: 'Freepik', category: 'assets', description: 'Vectors, photos, PSD', favicon: 'https://www.google.com/s2/favicons?domain=freepik.com&sz=64' },
      { id: '53', url: 'https://sketchfab.com', name: 'Sketchfab', category: 'assets', description: '3D model marketplace', favicon: 'https://www.google.com/s2/favicons?domain=sketchfab.com&sz=64' },
      { id: '54', url: 'https://iconify.design', name: 'Iconify', category: 'assets', description: 'Universal icon framework', favicon: 'https://www.google.com/s2/favicons?domain=iconify.design&sz=64' },
      { id: '55', url: 'https://www.fontshare.com', name: 'Fontshare', category: 'assets', description: 'Free quality fonts', favicon: 'https://www.google.com/s2/favicons?domain=fontshare.com&sz=64' },
      { id: '56', url: 'https://www.mixkit.co', name: 'Mixkit', category: 'assets', description: 'Free video/music assets', favicon: 'https://www.google.com/s2/favicons?domain=mixkit.co&sz=64' },
      { id: '140', url: 'https://www.pixabay.com', name: 'Pixabay', category: 'assets', description: 'Free media library', favicon: 'https://www.google.com/s2/favicons?domain=pixabay.com&sz=64' },
      { id: '141', url: 'https://www.videvo.net', name: 'Videvo', category: 'assets', description: 'Free stock footage', favicon: 'https://www.google.com/s2/favicons?domain=videvo.net&sz=64' },
      { id: '142', url: 'https://www.envato.com', name: 'Envato', category: 'assets', description: 'Creative assets marketplace', favicon: 'https://www.google.com/s2/favicons?domain=envato.com&sz=64' },
      { id: '143', url: 'https://www.artstation.com', name: 'ArtStation', category: 'assets', description: 'Artist portfolio/marketplace', favicon: 'https://www.google.com/s2/favicons?domain=artstation.com&sz=64' },
      { id: '144', url: 'https://www.turbosquid.com', name: 'TurboSquid', category: 'assets', description: '3D model marketplace', favicon: 'https://www.google.com/s2/favicons?domain=turbosquid.com&sz=64' },
      { id: '145', url: 'https://www.cgtrader.com', name: 'CGTrader', category: 'assets', description: '3D models & assets', favicon: 'https://www.google.com/s2/favicons?domain=cgtrader.com&sz=64' },
      { id: '146', url: 'https://polyhaven.com', name: 'Poly Haven', category: 'assets', description: 'Free 3D assets/HDRIs', favicon: 'https://www.google.com/s2/favicons?domain=polyhaven.com&sz=64' },
      { id: '147', url: 'https://www.iconfinder.com', name: 'Iconfinder', category: 'assets', description: 'Icon search engine', favicon: 'https://www.google.com/s2/favicons?domain=iconfinder.com&sz=64' },
      { id: '148', url: 'https://www.flaticon.com', name: 'Flaticon', category: 'assets', description: 'Free vector icons', favicon: 'https://www.google.com/s2/favicons?domain=flaticon.com&sz=64' },
      { id: '149', url: 'https://fonts.google.com', name: 'Google Fonts', category: 'assets', description: 'Free web fonts', favicon: 'https://www.google.com/s2/favicons?domain=fonts.google.com&sz=64' },
      { id: '150', url: 'https://www.humaaans.com', name: 'Humaaans', category: 'assets', description: 'Mix-and-match illustrations', favicon: 'https://www.google.com/s2/favicons?domain=humaaans.com&sz=64' },

      // ============ VIBE CODING (20 sites) ============
      { id: '60', url: 'https://cursor.com', name: 'Cursor', category: 'vibe-coding', description: 'AI-first code editor', favicon: 'https://www.google.com/s2/favicons?domain=cursor.com&sz=64' },
      { id: '61', url: 'https://v0.dev', name: 'v0', category: 'vibe-coding', description: 'Vercel AI UI generator', favicon: 'https://www.google.com/s2/favicons?domain=v0.dev&sz=64' },
      { id: '62', url: 'https://bolt.new', name: 'Bolt.new', category: 'vibe-coding', description: 'AI full-stack web dev', favicon: 'https://www.google.com/s2/favicons?domain=bolt.new&sz=64' },
      { id: '63', url: 'https://replit.com', name: 'Replit', category: 'vibe-coding', description: 'Browser IDE with AI', favicon: 'https://www.google.com/s2/favicons?domain=replit.com&sz=64' },
      { id: '64', url: 'https://www.lovable.dev', name: 'Lovable', category: 'vibe-coding', description: 'AI software engineer', favicon: 'https://www.google.com/s2/favicons?domain=lovable.dev&sz=64' },
      { id: '65', url: 'https://chat.openai.com', name: 'ChatGPT', category: 'vibe-coding', description: 'OpenAI chatbot', favicon: 'https://www.google.com/s2/favicons?domain=openai.com&sz=64' },
      { id: '66', url: 'https://claude.ai', name: 'Claude', category: 'vibe-coding', description: 'Anthropic AI assistant', favicon: 'https://www.google.com/s2/favicons?domain=claude.ai&sz=64' },
      { id: '67', url: 'https://github.com/features/copilot', name: 'GitHub Copilot', category: 'vibe-coding', description: 'AI pair programmer', favicon: 'https://www.google.com/s2/favicons?domain=github.com&sz=64' },
      { id: '151', url: 'https://www.windsurf.com', name: 'Windsurf', category: 'vibe-coding', description: 'Codeium AI IDE', favicon: 'https://www.google.com/s2/favicons?domain=windsurf.com&sz=64' },
      { id: '152', url: 'https://www.tabnine.com', name: 'Tabnine', category: 'vibe-coding', description: 'AI code completion', favicon: 'https://www.google.com/s2/favicons?domain=tabnine.com&sz=64' },
      { id: '153', url: 'https://www.codeium.com', name: 'Codeium', category: 'vibe-coding', description: 'Free AI code assistant', favicon: 'https://www.google.com/s2/favicons?domain=codeium.com&sz=64' },
      { id: '154', url: 'https://www.sourcegraph.com/cody', name: 'Sourcegraph Cody', category: 'vibe-coding', description: 'AI coding assistant', favicon: 'https://www.google.com/s2/favicons?domain=sourcegraph.com&sz=64' },
      { id: '155', url: 'https://www.continue.dev', name: 'Continue', category: 'vibe-coding', description: 'Open source AI IDE', favicon: 'https://www.google.com/s2/favicons?domain=continue.dev&sz=64' },
      { id: '156', url: 'https://www.pieces.app', name: 'Pieces', category: 'vibe-coding', description: 'AI dev productivity', favicon: 'https://www.google.com/s2/favicons?domain=pieces.app&sz=64' },
      { id: '157', url: 'https://www.aider.chat', name: 'Aider', category: 'vibe-coding', description: 'AI pair programming CLI', favicon: 'https://www.google.com/s2/favicons?domain=aider.chat&sz=64' },
      { id: '158', url: 'https://www.perplexity.ai', name: 'Perplexity', category: 'vibe-coding', description: 'AI search engine', favicon: 'https://www.google.com/s2/favicons?domain=perplexity.ai&sz=64' },
      { id: '159', url: 'https://www.phind.com', name: 'Phind', category: 'vibe-coding', description: 'AI search for devs', favicon: 'https://www.google.com/s2/favicons?domain=phind.com&sz=64' },
      { id: '160', url: 'https://gemini.google.com', name: 'Gemini', category: 'vibe-coding', description: 'Google AI assistant', favicon: 'https://www.google.com/s2/favicons?domain=gemini.google.com&sz=64' },
      { id: '161', url: 'https://www.blackbox.ai', name: 'Blackbox AI', category: 'vibe-coding', description: 'AI code generation', favicon: 'https://www.google.com/s2/favicons?domain=blackbox.ai&sz=64' },
      { id: '162', url: 'https://www.val.town', name: 'Val Town', category: 'vibe-coding', description: 'Social code hosting', favicon: 'https://www.google.com/s2/favicons?domain=val.town&sz=64' },

      // ============ MUSIC (12 sites) ============
      { id: '70', url: 'https://suno.ai', name: 'Suno', category: 'music', description: 'AI music generation', favicon: 'https://www.google.com/s2/favicons?domain=suno.ai&sz=64' },
      { id: '71', url: 'https://www.udio.com', name: 'Udio', category: 'music', description: 'AI song generator', favicon: 'https://www.google.com/s2/favicons?domain=udio.com&sz=64' },
      { id: '72', url: 'https://www.soundraw.io', name: 'Soundraw', category: 'music', description: 'AI music for creators', favicon: 'https://www.google.com/s2/favicons?domain=soundraw.io&sz=64' },
      { id: '73', url: 'https://www.splice.com', name: 'Splice', category: 'music', description: 'Samples & presets', favicon: 'https://www.google.com/s2/favicons?domain=splice.com&sz=64' },
      { id: '74', url: 'https://www.aiva.ai', name: 'AIVA', category: 'music', description: 'AI composer', favicon: 'https://www.google.com/s2/favicons?domain=aiva.ai&sz=64' },
      { id: '163', url: 'https://www.mubert.com', name: 'Mubert', category: 'music', description: 'AI generative music', favicon: 'https://www.google.com/s2/favicons?domain=mubert.com&sz=64' },
      { id: '164', url: 'https://www.beatoven.ai', name: 'Beatoven.ai', category: 'music', description: 'AI royalty-free music', favicon: 'https://www.google.com/s2/favicons?domain=beatoven.ai&sz=64' },
      { id: '165', url: 'https://www.boomy.com', name: 'Boomy', category: 'music', description: 'Create music in seconds', favicon: 'https://www.google.com/s2/favicons?domain=boomy.com&sz=64' },
      { id: '166', url: 'https://www.loudly.com', name: 'Loudly', category: 'music', description: 'AI music studio', favicon: 'https://www.google.com/s2/favicons?domain=loudly.com&sz=64' },
      { id: '167', url: 'https://www.stableaudio.com', name: 'Stable Audio', category: 'music', description: 'Stability AI music', favicon: 'https://www.google.com/s2/favicons?domain=stableaudio.com&sz=64' },
      { id: '168', url: 'https://www.epidemicsound.com', name: 'Epidemic Sound', category: 'music', description: 'Royalty-free music', favicon: 'https://www.google.com/s2/favicons?domain=epidemicsound.com&sz=64' },
      { id: '169', url: 'https://www.artlist.io', name: 'Artlist', category: 'music', description: 'Music licensing', favicon: 'https://www.google.com/s2/favicons?domain=artlist.io&sz=64' },

      // ============ AI AGENTS (15 sites) ============
      { id: '80', url: 'https://www.langchain.com', name: 'LangChain', category: 'ai-agents', description: 'LLM framework', favicon: 'https://www.google.com/s2/favicons?domain=langchain.com&sz=64' },
      { id: '81', url: 'https://www.crew.ai', name: 'CrewAI', category: 'ai-agents', description: 'AI agent orchestration', favicon: 'https://www.google.com/s2/favicons?domain=crew.ai&sz=64' },
      { id: '82', url: 'https://www.autogpt.net', name: 'AutoGPT', category: 'ai-agents', description: 'Autonomous AI agents', favicon: 'https://www.google.com/s2/favicons?domain=autogpt.net&sz=64' },
      { id: '83', url: 'https://dust.tt', name: 'Dust', category: 'ai-agents', description: 'Custom AI assistants', favicon: 'https://www.google.com/s2/favicons?domain=dust.tt&sz=64' },
      { id: '84', url: 'https://www.fixie.ai', name: 'Fixie', category: 'ai-agents', description: 'AI agent platform', favicon: 'https://www.google.com/s2/favicons?domain=fixie.ai&sz=64' },
      { id: '170', url: 'https://www.superagent.sh', name: 'Superagent', category: 'ai-agents', description: 'Open source agents', favicon: 'https://www.google.com/s2/favicons?domain=superagent.sh&sz=64' },
      { id: '171', url: 'https://www.agentgpt.reworkd.ai', name: 'AgentGPT', category: 'ai-agents', description: 'Browser AI agents', favicon: 'https://www.google.com/s2/favicons?domain=agentgpt.reworkd.ai&sz=64' },
      { id: '172', url: 'https://www.llamaindex.ai', name: 'LlamaIndex', category: 'ai-agents', description: 'Data framework for LLMs', favicon: 'https://www.google.com/s2/favicons?domain=llamaindex.ai&sz=64' },
      { id: '173', url: 'https://www.semantic-kernel.com', name: 'Semantic Kernel', category: 'ai-agents', description: 'Microsoft AI SDK', favicon: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=64' },
      { id: '174', url: 'https://www.voiceflow.com', name: 'Voiceflow', category: 'ai-agents', description: 'AI agent builder', favicon: 'https://www.google.com/s2/favicons?domain=voiceflow.com&sz=64' },
      { id: '175', url: 'https://www.relevanceai.com', name: 'Relevance AI', category: 'ai-agents', description: 'AI workforce builder', favicon: 'https://www.google.com/s2/favicons?domain=relevanceai.com&sz=64' },
      { id: '176', url: 'https://www.flowise.ai', name: 'Flowise', category: 'ai-agents', description: 'Open source LLM apps', favicon: 'https://www.google.com/s2/favicons?domain=flowise.ai&sz=64' },
      { id: '177', url: 'https://www.dify.ai', name: 'Dify', category: 'ai-agents', description: 'LLM app development', favicon: 'https://www.google.com/s2/favicons?domain=dify.ai&sz=64' },
      { id: '178', url: 'https://www.coze.com', name: 'Coze', category: 'ai-agents', description: 'ByteDance AI bots', favicon: 'https://www.google.com/s2/favicons?domain=coze.com&sz=64' },
      { id: '179', url: 'https://www.botpress.com', name: 'Botpress', category: 'ai-agents', description: 'Chatbot platform', favicon: 'https://www.google.com/s2/favicons?domain=botpress.com&sz=64' },

      // ============ NEWS & RESOURCES (15 sites) ============
      { id: '90', url: 'https://www.theverge.com/ai-artificial-intelligence', name: 'The Verge AI', category: 'news', description: 'AI news', favicon: 'https://www.google.com/s2/favicons?domain=theverge.com&sz=64' },
      { id: '91', url: 'https://techcrunch.com/category/artificial-intelligence/', name: 'TechCrunch AI', category: 'news', description: 'AI startup news', favicon: 'https://www.google.com/s2/favicons?domain=techcrunch.com&sz=64' },
      { id: '92', url: 'https://huggingface.co/papers', name: 'HuggingFace Papers', category: 'news', description: 'AI research papers', favicon: 'https://www.google.com/s2/favicons?domain=huggingface.co&sz=64' },
      { id: '93', url: 'https://www.bensbites.co', name: "Ben's Bites", category: 'news', description: 'Daily AI newsletter', favicon: 'https://www.google.com/s2/favicons?domain=bensbites.co&sz=64' },
      { id: '94', url: 'https://theresanaiforthat.com', name: "There's An AI", category: 'news', description: 'AI tools database', favicon: 'https://www.google.com/s2/favicons?domain=theresanaiforthat.com&sz=64' },
      { id: '180', url: 'https://www.aitoolreport.com', name: 'AI Tool Report', category: 'news', description: 'AI tools newsletter', favicon: 'https://www.google.com/s2/favicons?domain=aitoolreport.com&sz=64' },
      { id: '181', url: 'https://www.futuretools.io', name: 'Future Tools', category: 'news', description: 'AI tools collection', favicon: 'https://www.google.com/s2/favicons?domain=futuretools.io&sz=64' },
      { id: '182', url: 'https://www.producthunt.com/topics/artificial-intelligence', name: 'Product Hunt AI', category: 'news', description: 'New AI launches', favicon: 'https://www.google.com/s2/favicons?domain=producthunt.com&sz=64' },
      { id: '183', url: 'https://arxiv.org/list/cs.AI/recent', name: 'arXiv AI', category: 'news', description: 'AI research papers', favicon: 'https://www.google.com/s2/favicons?domain=arxiv.org&sz=64' },
      { id: '184', url: 'https://www.aiweekly.co', name: 'AI Weekly', category: 'news', description: 'Weekly AI digest', favicon: 'https://www.google.com/s2/favicons?domain=aiweekly.co&sz=64' },
      { id: '185', url: 'https://www.marktechpost.com', name: 'MarkTechPost', category: 'news', description: 'AI/ML news', favicon: 'https://www.google.com/s2/favicons?domain=marktechpost.com&sz=64' },
      { id: '186', url: 'https://www.theneurondaily.com', name: 'The Neuron', category: 'news', description: 'Daily AI newsletter', favicon: 'https://www.google.com/s2/favicons?domain=theneurondaily.com&sz=64' },
      { id: '187', url: 'https://www.synthedia.com', name: 'Synthedia', category: 'news', description: 'Synthetic media news', favicon: 'https://www.google.com/s2/favicons?domain=synthedia.com&sz=64' },
      { id: '188', url: 'https://www.aimodels.fyi', name: 'AI Models', category: 'news', description: 'AI model database', favicon: 'https://www.google.com/s2/favicons?domain=aimodels.fyi&sz=64' },
      { id: '189', url: 'https://www.toolify.ai', name: 'Toolify', category: 'news', description: 'AI tools directory', favicon: 'https://www.google.com/s2/favicons?domain=toolify.ai&sz=64' }
    ];

    chrome.storage.local.set({
      categories: defaultCategories,
      sites: sampleSites
    });
  }
});
