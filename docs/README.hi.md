# AmpUp Memory for Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) ·
[Deutsch](README.de.md) · **हिन्दी**

अपने second brain से कुछ भी पूछिए, और ऐसे जवाब पाइए जो उन्हीं notes से link होते हैं जिनसे वे आए हैं।

लोग Obsidian को second brain की तरह इस्तेमाल करते हैं: एक ऐसी जगह जहाँ वे जो सोचते, सीखते, करते और save करते हैं, सब
रहता है। AmpUp Memory इस जगह को वैसे पढ़ता है जैसे आप किसी अच्छे assistant से उम्मीद करेंगे, और इसे याद रखता है। आप
अपने vault में जो भी रखते हों, उसके बारे में पूछ सकते हैं:

- **क्या हुआ और कब**: daily notes, डायरी, logs।
- **क्या तय हुआ और क्या अभी बाकी है**: काम, projects, meetings, और वे लोग जिनके साथ आप काम करते हैं।
- **किसी topic के बारे में आप क्या जानते हैं**: research, पढ़ाई और course के notes, literature notes, Zettelkasten।
- **आप क्या सोच रहे थे**: ideas, drafts, plans और goals, और वे समय के साथ कैसे बदले।
- **आपने क्या save किया**: articles, web clips, posts, bookmarks, saved AI chats।
- **आपकी ज़िंदगी की बारीकियाँ**: सेहत, पैसा, घर, यात्रा, परिवार और दोस्त।

यह इन सबको जोड़कर भी काम करता है: "इस project को शुरू करने के बाद से मैंने क्या सीखा?", "इस महीने मैंने क्या plan
किया था, और असल में क्या हुआ?", या बस "इस बारे में मेरे notes क्या कहते हैं?"

यह plugin **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, एक open-source memory server, को आपकी अपनी
मशीन पर चलाता है। AmpUp Memory आपके notes को तारीख वाले facts में बदल देता है। जब आप सवाल पूछते हैं, तो plugin इन
facts में खोजता है और एक model से जवाब लिखवाता है, जिसमें इस्तेमाल किए गए हर note का हवाला होता है।

> ⭐ अगर यह काम का लगे, तो [GitHub पर AmpUp Memory को star दें](https://github.com/A79-ai/ampup-memory)। याद रखने
> का काम वही engine करता है।

## आप क्या कर सकते हैं

- **Ask memory** (memory से पूछें): छोटा सवाल, जिसका जवाब आपके notes से आता है, साथ में इस्तेमाल हुए notes के
  `[[links]]`।
- **Plan from memory (deep)** (memory से plan, विस्तार से): plans, तुलना और सारांश। सवाल को कई searches में बाँटा
  जाता है ताकि जवाब कई notes पर आधारित हो।
- **Memory chat**: history और follow-up सवालों वाला chat view, किसी tab में या sidebar में। हर chat एक note के रूप
  में भी save होती है।
- **Search in** (इसमें खोजें): सवाल को एक ही folder तक सीमित रखें, जैसे कोई project या course।
- **👍 / 👎**: जवाब को rate करें। AmpUp Memory आपकी ratings से सीखता है और आगे मिलते-जुलते सवालों पर model को छोटी
  सलाह देता है।

### यह किन बातों पर ध्यान देता है

- **यूँ ही कही गई बातें।** "आज standing desk ले आया, इसे कैसे set up करूँ?" सिर्फ़ एक सवाल नहीं, बल्कि एक खरीदारी
  के रूप में याद रखा जाता है।
- **समय के साथ बदलाव।** जब कोई value बदलती है (नई नौकरी, नया पता, नया target), तो सबसे नई value मानी जाती है, और
  पुरानी भी रखी जाती है ताकि आप पूछ सकें कि क्या बदला।
- **तारीखें।** "पिछले weekend" और "दो हफ़्ते पहले" को असली तारीखों में बदला जाता है, ताकि आप पूछ सकें कि मार्च में
  क्या हुआ था या कोई बात कितने दिन पहले की है।
- **Fact किसका है।** आपने क्या किया, किसी और ने meeting में क्या कहा, और assistant ने सिर्फ़ क्या सुझाया, ये सब
  अलग-अलग रखे जाते हैं।
- **आपके हिसाब से सुझाव।** Tips इस पर आधारित होते हैं कि आपके notes के मुताबिक आपके पास पहले से क्या है, आप क्या
  करते हैं या क्या सीख रहे हैं, न कि आपको वह चीज़ खरीदने को कहते हैं जो आपके पास पहले से है।

जिन notes के frontmatter में `source`, `url`, `creator` या `author` होता है, उन्हें किसी और से save किया गया माना
जाता है: उनके facts उन जगहों और विषयों के बारे में होते हैं जिन पर वे notes हैं, आपके बारे में नहीं।

## Install करें

### 1. AmpUp Memory server install करें (एक बार)

macOS या Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/main/install.sh | sh
```

यह `ampup-memory` को `~/.local/bin` में install करता है, जहाँ plugin उसे ढूँढता है। अगर plugin उसे नहीं ढूँढ पाता,
तो वह आपके लिए ये steps खोल देता है। Install करने के दूसरे तरीके
[AmpUp Memory README](https://github.com/A79-ai/ampup-memory#other-ways-to-install) में हैं।

### 2. Plugin install करें

- **[BRAT](https://github.com/TfTHacker/obsidian42-brat) से**: इस repository का URL beta plugin के रूप में जोड़ें (इसके
  लिए एक published [release](../../../releases) होनी चाहिए)।
- **हाथ से**: इस repository से `main.js`, `manifest.json` और `styles.css` को
  `<your vault>/.obsidian/plugins/ampup-memory/` में copy करें, फिर plugin चालू करें।

### 3. चुनें कि क्या याद रखना है

Brain icon पर click करें। पहली बार यह जाँचता है कि ज़रूरत की हर चीज़ install है या नहीं, और पूछता है कि कौन से folders
याद रखने हैं। जब तक आप **Start** नहीं दबाते, न कुछ पढ़ा जाता है और न किसी model को भेजा जाता है।

उसके बाद:

- **Sync अपने आप होता है।** Obsidian खुलने पर notes जाँचे जाते हैं, और कोई बदलाव आपके लिखना बंद करने के लगभग 15 सेकंड
  बाद ले लिया जाता है। Settings में **Sync now** (अभी sync करें) सब कुछ एक साथ जाँचता है।
- **Chat के सबसे ऊपर की line बताती है कि काम कहाँ तक पहुँचा**: `Reading your notes: 20 of 61`, फिर `Ready`। पढ़ते समय भी
  आप सवाल पूछ सकते हैं, पर काम पूरा होने तक जवाबों में कुछ छूट सकता है। पढ़ना अटक जाए तो वजह भी वहीं दिखती है।
- **Search in** (इसमें खोजें) किसी सवाल को एक folder तक सीमित रखता है। क्या याद रखना है, यह बदलने के लिए
  Settings → AmpUp Memory खोलें।

### 4. Model चुनें

Settings → AmpUp Memory → Model:

| Provider | आपको क्या चाहिए |
|---|---|
| Claude API key | एक Anthropic API key |
| OpenAI-compatible | OpenAI, OpenRouter, Gemini या किसी भी compatible API की key और base URL |
| My signed-in Claude (no key) (मेरा signed-in Claude, key की ज़रूरत नहीं) | `claude` command-line tool, signed in |

एक model आपके notes पढ़कर उन्हें facts में बदलता है; दूसरा जवाब लिखता है। Claude के साथ, शुरुआती setting में Claude
Haiku पढ़ता है और Claude Opus जवाब देता है, और हम इसी तरह test करते हैं। OpenAI-compatible provider के साथ, जब तक आप
अलग extraction model set न करें, एक ही model दोनों काम करता है। बड़े vault को बड़े model से पढ़वाने का खर्च कई गुना
ज़्यादा होता है।

## यह कितना अच्छा याद रखता है

हम कमियाँ ढूँढने के लिए long-term memory के दो public benchmarks इस्तेमाल करते हैं। जब plugin कुछ गलत करता है, तो हम
रोज़मर्रा के notes के लिए एक सामान्य नियम लिखते हैं, किसी test के सवाल के लिए कभी नहीं।

**Setup:** हर chat history को एक vault में save किया जाता है, हर conversation का एक note, और plugin उन notes को पढ़ता
है। Claude Haiku 5.5 facts निकालता है, Claude Opus 5.5 जवाब देता है, और Claude Opus 5.5 हर जवाब को benchmark के
reference answer से मिलाकर grade करता है। दिसंबर 2026 में मापा गया।

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) किसी व्यक्ति की chat history के बारे में
सवाल पूछता है, जिसमें हर बार लगभग 50 conversations (लगभग 115,000 tokens) होती हैं: एक fact, कई conversations में
बिखरे facts, तारीखें और समय, बदली हुई बातें, पसंद, और ऐसे सवाल जिनका जवाब history में है ही नहीं।

120 सवालों के एक sample पर, जिसे हमने कमियाँ ढूँढने के लिए भी इस्तेमाल किया, plugin ने अपने मौजूदा नियमों के साथ,
हर note को शुरुआत से पढ़कर, **96.7%** (116/120) स्कोर किया। नीचे के बाकी नतीजे नियमों के सबसे नए बदलावों से पहले मापे गए थे।

120 दूसरे सवालों पर, जिन्हें run करते समय तक हमने देखा नहीं था, और हर note को शुरुआत से पढ़कर, plugin ने **93.3%**
(112/120) स्कोर किया:

यह नतीजा पुराना है: यह 22 दिसंबर 2026 का है, मौजूदा नियमों से पहले का। हम इन सवालों को मौजूदा नियमों के साथ दोबारा चला रहे हैं।

| सवाल का प्रकार | सही |
|---|---|
| किसी एक conversation में आपकी कही बात | 18/18 |
| Assistant की कही बात | 20/20 |
| बदले हुए facts | 22/22 |
| कई conversations में बिखरे facts | 24/27 |
| तारीखें और समय | 20/23 |
| पसंद | 8/10 |

संदर्भ के लिए, Mem0 [अपने research page](https://mem0.ai/research) पर LongMemEval में 94.4 का स्कोर बताता है। उस page पर
यह नहीं लिखा है कि कौन से models या सवाल इस्तेमाल हुए, इसलिए इस संख्या की हमारे नतीजों से सीधी तुलना नहीं की जा सकती।

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) दो लोगों के बीच कई महीनों तक चली लंबी बातचीत के बारे में सवाल
पूछता है। 361 सवालों के एक sample पर plugin ने **95.3%** (344/361) स्कोर किया।

ये सभी नतीजे version 0.1.0 के हैं। Version 0.2.0 notes को उन्हीं नियमों से पढ़ता है; इसमें सिर्फ़ जवाबों के layout का एक
निर्देश जुड़ा है, जिसे अभी मापा नहीं गया है।

### लागत के बारे में

लागत list prices पर प्रति सवाल API खर्च का अनुमान है, जिसमें पूरी history पढ़ने का खर्च शामिल है, लेकिन grading का
नहीं। LongMemEval में हर सवाल के साथ उसकी अपनी history आती है, इसलिए plugin हर सवाल के लिए लगभग 50 conversations पढ़ता
है। असली vault में notes एक बार पढ़े जाते हैं, उसके बाद सिर्फ़ नए या बदले हुए notes, इसलिए ज़्यादातर सवालों पर सिर्फ़
जवाब का खर्च आता है। पूरी history prompt में डालने पर हर सवाल पर पूरी history का खर्च आता है, और यह खर्च vault के साथ
बढ़ता जाता है।

हमने 44 सवालों के tokens दर्ज किए: एक history पढ़ने का खर्च लगभग $0.43 है, सिर्फ़ एक बार, और हर जवाब का लगभग $0.17।
LongMemEval के एक सवाल में दोनों लगते हैं, इसलिए उसका कुल खर्च लगभग $0.60 है।

हमारी इस्तेमाल की गई scripts [`evals/`](../evals) में हैं; datasets अलग से download करने होते हैं।

## Install करने से पहले: यह plugin Obsidian के बाहर क्या करता है

Obsidian चाहता है कि plugins ये बातें पहले ही बता दें।

- **यह आपके computer पर एक program चलाता है।** यह AmpUp Memory server (`ampup-memory`) शुरू करता है और Obsidian बंद
  होने पर उसे रोक देता है। "My signed-in Claude" के साथ यह `claude` command-line tool भी चलाता है।
- **यह local ports खोलता है।** Memory server `127.0.0.1:8094` पर सुनता है। "My signed-in Claude" के साथ, एक छोटा
  local bridge `127.0.0.1:8097` पर भी सुनता है। दोनों सिर्फ़ इसी मशीन से connections लेते हैं, और bridge सिर्फ़ उसी
  memory server को जवाब देता है जिसे इस plugin ने शुरू किया है।
- **यह आपके notes आपके चुने model को भेजता है।** जिन notes को यह पढ़ता है उनका text (पूरा vault, या सिर्फ़ आपके
  शामिल किए folders) facts निकालने के लिए आपके model provider को जाता है, और हर सवाल के साथ उससे मेल खाते facts जाते
  हैं। AmpUp को कुछ नहीं भेजा जाता। Server की अपनी telemetry और update checks बंद हैं। पहली बार इस्तेमाल पर server,
  search results को locally rank करने के लिए, अपने GitHub release से ONNX Runtime download करता है (उसके sha256 से
  जाँचा जाता है और `~/.ampup-memory` में रखा जाता है)।
- **इसके लिए किसी model provider का account चाहिए।** API key आपके vault के अंदर इस plugin की settings file
  (`.obsidian/plugins/ampup-memory/data.json`) में रखी जाती है, या उस `.env` file से पढ़ी जाती है जिसका रास्ता आप
  देते हैं।
- **यह आपके notes के बाहर भी files लिखता है।** Memory आपके vault के अंदर `.ampup-memory/` में रखी जाती है, जो एक
  hidden folder है और Obsidian में नहीं दिखता, जब तक आप कोई दूसरा folder न चुनें। Chats और saved जवाब notes के रूप
  में लिखे जाते हैं, और वे notes दोबारा facts की तरह नहीं पढ़े जाते। हाँ, memory आपके सवालों, जवाबों और ratings का
  record आपकी मशीन पर रखती है, ताकि उनसे सलाह सीख सके।
- **आप जो delete करते हैं, उसे यह भूल जाता है।** जब आप कोई note edit या delete करते हैं, तो उसके पुराने text से पढ़े गए
  facts memory से मिटा दिए जाते हैं। Note का नाम बदलने या उसे दूसरी जगह ले जाने पर facts बने रहते हैं।
- **सिर्फ़ Desktop**, macOS और Linux पर।

## जानने लायक settings

- **What to remember / Leave out** (क्या याद रखें / क्या छोड़ें): memory में क्या भेजा जाए।
- **Rebuild memory** (memory दोबारा बनाएँ): memory मिटाकर पूरा vault फिर से पढ़ता है (इसमें model calls का खर्च आता
  है)। Update के बाद अगर आप चाहते हैं कि पुराने notes भी नए नियमों से पढ़े जाएँ, तो इसे चलाएँ; वरना नए नियम सिर्फ़ नए और
  edit किए गए notes पर लागू होते हैं।
- **Start the server automatically** (server अपने-आप शुरू करें): अगर आप अपना खुद का AmpUp Memory server चलाते हैं तो
  इसे बंद करें। उस mode में plugin सिर्फ़ सवाल पूछता है; notes नहीं भेजता।

## समस्या आने पर

- **"Server not installed"** (server install नहीं है): ऊपर वाला install command चलाएँ, फिर command palette से "Set up
  the memory server" (memory server set up करें) चलाएँ और *I've installed it, start* (install कर लिया, शुरू करें) पर
  click करें।
- **Server शुरू नहीं हुआ**: memory folder (आपके vault में `.ampup-memory/`) में `server.log` पढ़ें।
- **"No facts yet"** (अभी कोई facts नहीं हैं): notes load होने के बाद extraction background में चलता है; बड़े vaults में
  पहली बार थोड़ा समय लगता है।

## Development

Plugin एक ही unbundled `main.js` है, इसलिए कोई build step नहीं है। `scripts/harness/run.js` इसे Obsidian के बाहर किसी
vault folder पर चलाता है:

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

अगर आप इसे "My signed-in Claude" के साथ loop में चलाते हैं और Claude Code के लिए AmpUp Memory plugin भी इस्तेमाल करते
हैं, तो `AMPUP_MEMORY_HOOKS=off` set करें ताकि test calls memory sessions न खोलें। Plugin की अपनी calls में यह पहले से
set है।

`node scripts/test.js` उन हिस्सों को जाँचता है जो files, processes और ports से जुड़े हैं; इसे किसी server या model की
ज़रूरत नहीं।

Releases: `manifest.json` और `versions.json` में `version` बढ़ाएँ, फिर उसी version (`0.1.1`) का tag push करें। Release
workflow `main.js`, `manifest.json` और `styles.css` attach करता है।

## License

Apache 2.0, [AmpUp Memory](https://github.com/A79-ai/ampup-memory) की तरह।
