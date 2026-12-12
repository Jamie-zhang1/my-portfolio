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
      title:"一句“今天不改”，该不该进清单？",
      intro:"最开始做「听到了咩」时，我想解决一个很具体的问题。别人当面交代了几件事，我能不能先录下来，回头再逐条确认？后来我发现，手头往往已经有聊天记录、会议音频，或者几张连在一起的截图。让人对着手机再念一遍，多了一道工序。",
      decision:"四种输入，最后都要核对一次",
      reason:"我保留了现场录音，也加了粘贴文字、上传音频和截图识别。录音需要转写，截图需要提取文字，粘贴的消息可以直接看。它们最后都回到一段能修改的原文。用户核对原文之后，才开始拆分任务。",
      comparison:[["口述中的第三句","埋点变更先记下来，今天不改。"],["核对后的清单","周三前发新版需求说明。更新演示截图。"]],
      caption:"同一段口述的核对样例。保留前两件事，第三件暂缓。",
      test:"把候选项和已确认的任务分开",
      method:"“埋点变更”看上去像一件任务，后半句却改变了它的时间。为此我把识别结果放在候选区，允许修改和取消勾选。试着给第一条加上“给项目组”，取消第二条再确认，清单里就只该留下改过的第一条。",
      next:"图片入口从单张扩展到多张后，可以在提交前预览和删除。下一步我想用两张有重叠消息的长截图，检查同一件事会不会重复出现，以及跨图的“今天不改”能否跟上前一句。"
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
    tools:"Next.js · TypeScript · MiMo",
    links:[[sheep,"项目源码","Source"],[sheep+"/commit/ea3cb420c114f5d0274f122f15e58e8657e9cf50","多图支持","Multiple images"],[sheep+"/commit/b7bded7fbb397f4286c49a65c5d26178e92ff04f","任务确认","Task review"]]
  },
  "proddoc-ai":{
    zh:{
      title:"改过的模块名，交付时还在吗？",
      intro:"写产品说明书，我常常先花时间找资料。功能清单在一处，截图在另一处，上一版手册里还有几段能沿用。材料找齐之后，我得决定给谁看、先讲什么。给客服团队的操作手册和给产品团队的功能概览，章节顺序就很不同。",
      decision:"先确定读者，再安排章节",
      reason:"我把产品名称、类型、目标用户、模块和文档用途拆开填写。名称和读者决定开头怎么写，模块决定正文要讲哪几件事，文档用途则决定用哪一套模板。这样，改一个模块时，我可以直接回到对应字段。",
      comparison:[["原稿 · 第二章","客户档案　/　任务协作　/　数据看板"],["修订稿 · 第二章","客户档案　/　工单流转　/　数据看板"]],
      caption:"智能客户工作台 · 同一模板重建前后的模块顺序。",
      test:"草稿之后还有几步",
      method:"在上面的模板里把“任务协作”改成“工单流转”。原预览保留到再次生成，读者可以对照修改前后的第二章。复制章节后，再检查一次新名称是否写进了正文。",
      next:"完整工作台还要支持修改草稿、找回历史版本和导出 Word。我把截图和长文档的本地保存迁到了 IndexedDB。下一次验证会用同一份带图文档，依次刷新、重开和导出，逐一核对模块名称和图片顺序。"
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
      next:"The full editor supports revision, history and Word export. I moved screenshots and long documents to IndexedDB. Next I want to reopen the same illustrated draft after a refresh and compare its names and image order with the export."
    },
    tools:"Next.js · TypeScript · IndexedDB",
    links:[[docs,"项目源码","Source"],[docs+"/commit/5de97824a12a641aca302bbd80d6bfc78904556a","预览与导出","Preview and export"],[docs+"/commit/881c826b53dda33720a302c7d129a8db5b1210dd","文档存储","Storage"]]
  },
  "ai-decision-copilot":{
    zh:{
      title:"还没有选项时，第一步填什么？",
      intro:"我做决策助手时发现，“帮我选一下”可能指两件事。有时我已经在语音输入和图片识别之间犹豫，有时我只知道，想让第一次记录任务的人更省事。后一种情况下，要我先填方案 A 和方案 B，我很难往下走。",
      decision:"把列选项和比较选项分开",
      reason:"我给原型设计了两个起点。手里已经有选项，就保留原话，确认目标后直接比较。只有目标，就先把可能的方向列出来，让人补充或删减，确认后再进入相同的比较步骤。",
      comparison:[["已有选项","下一版先做语音输入，还是图片识别？"],["只有目标","怎样让第一次记录任务的人更省事？"]],
      caption:"原型输入示例 · 第二条路径需要先确认候选方向。",
      test:"比较时，两个方案要回答同一个问题",
      method:"我把目标、选项和比较维度分开保存。把“使用频率”放到同一行，就能看到语音适合当面交代，图片适合已有截图。换到“实现风险”，要检查的就成了噪声和跨图重复消息。",
      next:"这里可以切换两个预设案例。下一步我想在完整原型里固定候选项，只把目标从“首次使用更省事”换成“降低实现风险”，看看推荐理由能否解释这次变化。"
    },
    en:{
      title:"What if I don’t have two options yet?",
      intro:"Sometimes I’m deciding between voice input and image recognition. Other times I only know that I want to make the first task easier to record. Asking for A and B immediately makes that second question much harder to ask.",
      decision:"Separate shortlisting from comparison",
      reason:"I designed two starting points. Keep existing options and confirm the goal, or suggest directions from a goal and let people add or remove them. Both paths lead to the same comparison.",
      comparison:[["With options","Should voice or image recognition come first?"],["With a goal","How can we make the first task easier to capture?"]],
      caption:"Prototype prompts · The second path needs a shortlist first.",
      test:"Ask both options the same question",
      method:"I separated the goal, options and criteria. Reading across the frequency row shows where each input is useful. Switching to risk brings up background noise and duplicate text across screenshots.",
      next:"This page offers two preset examples. Next I want to keep both options fixed in the prototype and change only the goal from ease of first use to lower implementation risk. The recommendation should explain what changed."
    },
    tools:"React · TypeScript",links:[]
  }
};
