import type { Slug } from "./portfolio";

type Story = {
  title:string;intro:string;decision:string;reason:string;comparison:string[][];
  caption:string;test:string;method:string;next:string;
};

const sheep="https://github.com/Jamie-zhang1/heard-sheep";
const docs="https://github.com/Jamie-zhang1/proddoc-ai";

export const stories:Record<Slug,{zh:Story;en:Story;tools:string;links:string[][]}>={
  "heard-sheep":{
    zh:{
      title:"“今天不改”，还要记进清单吗？",
      intro:"有时候，散会前的最后半分钟比整场会都忙。刚记下“周三前发新版需求说明”，又听到一句“演示截图也更新一下”。等我打开备忘录，已经记不清周三是不是两件事的截止时间了。",
      decision:"手头有什么，就从什么开始",
      reason:"起初我给「听到了咩」做了一个录音键。后来发现，很多事其实已经写在群聊里了。于是我又加了粘贴文字、上传音频和识别截图。现在，哪句话没听清、哪个时间写错了，都可以先回到原话里改。",
      comparison:[["会议里还提到","埋点变更先记下来，今天不改。"],["今天要跟进的事","周三前发新版需求说明。更新演示截图。"]],
      caption:"三件事都提到了，眼下要做的只有两件。",
      test:"最后留哪几条，还是自己说了算",
      method:"“埋点变更”听着像一条任务，可后面还有一句“今天不改”。所以我把最后一步留给了你。截止时间可以改，暂时不做的事可以去掉，确认后再放进清单。",
      next:"还有一种情况我很在意。聊天截图经常首尾重叠，有时“今天不改”恰好落在下一张。把两张图连起来读，才能弄清前一句到底要不要做。"
    },
    en:{
      title:"Does “not today” belong on the list?",
      intro:"I wanted to record a few spoken requests and review them later. Then I noticed how often the source already existed as a message, a meeting recording, or a sequence of screenshots. Reading it all back into a microphone added a step.",
      decision:"Four inputs, one review",
      reason:"I kept live recording and added pasted text, audio files and screenshots. Audio needs transcription and images need text recognition. All four paths meet at an editable transcript, before it is split into candidate tasks.",
      comparison:[["Last sentence","Note the tracking changes, but leave them for another day."],["After review","Send the revised brief by Wednesday. Update the demo screenshots."]],
      caption:"One sample request, with the third item deferred.",
      test:"Keep candidates separate from saved tasks",
      method:"The first half of the sentence sounds actionable. The second changes its timing. Try adding “to the team” to the first item, unchecking the second, then confirming. Only the edited task should remain.",
      next:"Multi-image upload now lets me preview and remove images. My next test is a pair of overlapping screenshots. I want to check for duplicate tasks and for qualifiers split across images."
    },
    tools:"Next.js · TypeScript · Web Audio",
    links:[[sheep,"项目源码","Source"],[sheep+"/commit/ea3cb420c114f5d0274f122f15e58e8657e9cf50","多图支持","Multiple images"],[sheep+"/commit/b7bded7fbb397f4286c49a65c5d26178e92ff04f","任务确认","Task review"]]
  },
  "proddoc-ai":{
    zh:{
      title:"写说明书，最费时间的是哪一步？",
      intro:"对我来说，常常是找资料。功能清单在表格里，几张截图散在聊天记录里，上一版手册还有几段能用。等东西找齐了，面前的文档往往还是空白的。",
      decision:"先想想，谁会打开这份手册",
      reason:"新来的客服同事接到第一张工单，最想知道的可能是“这张单该转给谁”。如果目录里只写着“任务协作”，他很难一眼找到答案。换成“工单流转”，下一步就好找多了。",
      comparison:[["一开始的目录","客户档案　/　任务协作　/　数据看板"],["改给客服团队看","客户档案　/　工单流转　/　数据看板"]],
      caption:"同一份手册，第二节换成了读者平时会用的说法。",
      test:"改了目录，正文也要跟得上",
      method:"我把模块名和章节放在一起对照。上面的例子里，改掉“任务协作”再生成一次，就能看到第二章跟着变了，其他两节还在原来的位置。",
      next:"交付前，我习惯再打开一次导出的 Word 文档。照着步骤走一遍，看看按钮名称对不对，截图能不能帮人找到下一步。"
    },
    en:{
      title:"Did the new module name make it into the manual?",
      intro:"A feature list, a folder of screenshots and last month’s manual can all describe one product. Once I have those materials, I still have to choose the reader. A support guide needs a different order from a product overview.",
      decision:"Choose a reader before writing chapters",
      reason:"I separated product name, type, audience, modules and document purpose. The first fields shape the introduction. Modules supply the chapter contents. The purpose determines the template.",
      comparison:[["Original chapter","Client records / Task sharing / Dashboard"],["Revised chapter","Client records / Ticket routing / Dashboard"]],
      caption:"Client workspace · One module renamed in the same template.",
      test:"A draft still needs a handoff",
      method:"Change “Task sharing” to “Ticket routing”. The previous draft stays visible until you generate again. Compare chapter two, then copy it and check the new name.",
      next:"Before handing over the Word file, I like to follow the instructions myself. Do the button names match the screen? Is each screenshot where a reader needs it?"
    },
    tools:"Next.js · TypeScript · IndexedDB",
    links:[[docs,"项目源码","Source"],[docs+"/commit/5de97824a12a641aca302bbd80d6bfc78904556a","预览与导出","Preview and export"],[docs+"/commit/881c826b53dda33720a302c7d129a8db5b1210dd","文档存储","Storage"]]
  },
  "ai-decision-copilot":{
    zh:{
      title:"有时我知道想做什么，却不知道能怎么选",
      intro:"做「听到了咩」时，我一直在想，怎么让人第一次记待办就觉得省事？后来，这个问题才慢慢变成了“先做语音输入，还是先做图片识别？”",
      decision:"一个问题，也可以是起点",
      reason:"如果一上来就得填方案 A 和方案 B，我大概会卡在第一步。所以我把选项留成了选填。已经有了几个主意，就摆在一起比一比。只有一个目标，也可以先从这个目标出发，看看有哪些路可走。",
      comparison:[["有两个主意","先做语音输入，还是图片识别？"],["只有一个目标","怎样让第一次记待办更省事？"]],
      caption:"一个是我最后问的问题，一个是我最初的念头。",
      test:"你最在意的事，会改变答案",
      method:"如果任务多半是当面交代的，按一下录音键最方便。如果平时都在工作群里沟通，发张截图就能省去复制粘贴。两种做法都有用，得先弄清楚自己更常遇到哪一种。",
      next:"所以我希望助手把理由也说清楚。看到“先做语音输入”时，我还想知道，换到嘈杂的会议室里，这个建议还合适吗？"
    },
    en:{
      title:"What if I don’t have two options yet?",
      intro:"Sometimes I’m deciding between voice input and image recognition. Other times I only know that I want to make the first task easier to record. Asking for A and B immediately makes that second question much harder to ask.",
      decision:"Why I made the options optional",
      reason:"Only the question is required. Add two or more options to compare them, or start with a goal and get suggestions with an analysis.",
      comparison:[["With options","How can we make the first task easier to capture?\nA　Voice input\nB　Image recognition"],["With a goal", "How can we make the first task easier to capture?\nOptions left blank"]],
      caption:"One question, two starting points. The first includes two options. The second gives only the goal.",
      test:"Ask both options the same question",
      method:"A quick recording works well for a request made in person. For a team that lives in group chats, a screenshot saves a round of copying and pasting. Which situation comes up more often?",
      next:"If the answer is “start with voice”, I want to know what that assumes. Would the same advice hold in a noisy meeting room?"
    },
    tools:"JavaScript · Node.js · Express",links:[]
  }
};
