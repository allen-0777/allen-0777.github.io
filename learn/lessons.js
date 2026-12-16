/* WOWSCLY 學習中心 — 課程資料
 *
 * 要新增一課，把一筆物件加進對應分類的 items。
 * 欄位：
 *   id       一旦上線就不要改。這台裝置的「看過」是用 id 記的。
 *   type     "article"（文章）或 "video"（影片）
 *   title    標題
 *   summary  一行說明
 *   url      真的打得開的網址。站內用 /wowscly/... ，站外用 https://...
 *            留空字串就會顯示「準備中」，標題不能點。
 *   isNew    true 才顯示 NEW，可不寫。
 *
 * layout 用 "steps"（編號 STEP 的入門路線）或 "groups"（分類裡再分小組）。
 * 看過存在瀏覽器的 localStorage，鍵名是 wowscly-learn-seen。不會上傳。
 */
(function (root) {
  root.WOWSCLY_LEARN = {
    categories: [
      {
        id: "starter",
        name: "新手學程",
        layout: "steps",
        intro: "先把 Claude Code 裝好，再照短片的順序走一遍。",
        groups: [
          {
            title: "先走完這一條",
            items: [
              {
                id: "starter-install",
                type: "article",
                title: "先裝好，再問它有沒有吃到剪片 skill",
                summary: "Claude Code 開起來之後，問一聲現在有哪些 skill。有列出 mografy 就算裝上了。",
                url: "/wowscly/claude-code-edit/"
              },
              {
                id: "starter-overview",
                type: "article",
                title: "短片七步先看全貌",
                summary: "素材、腳本、口白挑版本、對時、混音、畫面、輸出。手記把順序跟指令卡放在一起。",
                url: "https://portaly.cc/wowscly/product/9Hns9H9M4Bg2wyTkKNHk"
              },
              {
                id: "starter-assets",
                type: "article",
                title: "素材先歸位，再交給代理",
                summary: "原始檔放哪、哪些不能改，先講清楚。代理才不會拿錯檔來剪。",
                url: ""
              },
              {
                id: "starter-script",
                type: "article",
                title: "腳本寫短，口白先挑一版",
                summary: "同一段可以出好幾個版本。先選定再對時，比較不會整支重來。",
                url: ""
              },
              {
                id: "starter-sync",
                type: "article",
                title: "對時跟混音分開做",
                summary: "口白卡上畫面是一關，人聲跟配樂的音量是下一關。不要混在同一步。",
                url: ""
              },
              {
                id: "starter-picture",
                type: "article",
                title: "畫面交給 Mografy，字幕再看 Remotion",
                summary: "直式字卡跟教學動畫用 Mografy。要用 React 寫字幕跟轉場，再裝 Remotion。",
                url: "https://github.com/mografy/mografy"
              },
              {
                id: "starter-agents",
                type: "article",
                title: "Claude Code 跟 Codex 先固定一個",
                summary: "兩個都能跑同一套 skill。先用一個把片出完，再決定要不要換。",
                url: ""
              },
              {
                id: "starter-approve",
                type: "article",
                title: "送出之前先練習按停",
                summary: "代理可以起草文案跟檔名。寄出、發文、刪檔，要等你點頭。",
                url: ""
              }
            ]
          }
        ]
      },
      {
        id: "editing",
        name: "AI 剪片",
        layout: "groups",
        intro: "用 Claude Code 接 Mografy，把一支短片拆成重跑得了的步驟。",
        groups: [
          {
            title: "出片順序",
            items: [
              {
                id: "editing-assets",
                type: "article",
                title: "素材：檔名跟資料夾先講好",
                summary: "代理讀檔之前，先約好原始檔、成品跟不能覆寫的那一層。",
                url: ""
              },
              {
                id: "editing-script",
                type: "article",
                title: "腳本：一句話一個鏡頭",
                summary: "短片的句子要短到對得上畫面。寫完先自己念一遍，再交給它拆。",
                url: ""
              },
              {
                id: "editing-voice",
                type: "video",
                title: "口白挑版本：先選再往下做",
                summary: "同一段留好幾個版本。選定之前不要對時，也不要混音。",
                url: "",
                isNew: true
              },
              {
                id: "editing-sync",
                type: "article",
                title: "對時：口白跟畫面落在同一格",
                summary: "先對準人聲，再看字卡要不要跟著那一句走。",
                url: ""
              },
              {
                id: "editing-mix",
                type: "article",
                title: "混音：人聲、配樂、環境音分開",
                summary: "三軌分開調。人聲聽得見，比配樂先滿更重要。",
                url: ""
              },
              {
                id: "editing-picture",
                type: "article",
                title: "畫面：字卡跟動態交給 Mografy",
                summary: "用程式畫直式字卡跟教學動畫，本機可以預覽再輸出。",
                url: "https://github.com/mografy/mografy"
              },
              {
                id: "editing-export",
                type: "article",
                title: "輸出：比例跟長度先核對再壓",
                summary: "直式短片先確認比例、時長跟音量，再壓成要上傳的檔。",
                url: ""
              }
            ]
          },
          {
            title: "動態工具",
            items: [
              {
                id: "editing-mografy",
                type: "article",
                title: "Mografy 從官方倉庫裝",
                summary: "需要 Node.js 22.12 以上。授權跟最新版都以 GitHub 上的為準。",
                url: "https://github.com/mografy/mografy"
              },
              {
                id: "editing-remotion",
                type: "article",
                title: "Remotion 適合字幕跟轉場的時候",
                summary: "用 React 寫影片。字幕、轉場跟音效可以參考官方整理的規則。",
                url: "https://github.com/remotion-dev/skills"
              },
              {
                id: "editing-skills",
                type: "article",
                title: "裝完怎麼確認 skill 有被吃到",
                summary: "打開 Claude Code 或 Codex，問它現在有哪些剪輯用的 skill。",
                url: "/wowscly/claude-code-edit/"
              },
              {
                id: "editing-preview",
                type: "video",
                title: "本機預覽跟最後輸出差在哪",
                summary: "預覽過不代表壓出去的檔一樣。輸出前再看一次比例、音量跟時長。",
                url: "",
                isNew: true
              }
            ]
          }
        ]
      },
      {
        id: "automation",
        name: "自動化工作流",
        layout: "groups",
        intro: "代理、排程、自己的資料、留言轉私訊，人要點頭的地方先留好。",
        groups: [
          {
            title: "代理跟排程",
            items: [
              {
                id: "automation-agents",
                type: "article",
                title: "同一套 skill，Claude Code 跟 Codex 都能叫",
                summary: "先固定一個把流程跑完。換工具時，skill 跟資料夾約定不用重寫。",
                url: ""
              },
              {
                id: "automation-schedule",
                type: "article",
                title: "選題報告送到手上，發不發你決定",
                summary: "固定時間把報告推過來。選哪個題目、要不要發，還是你自己拍板。",
                url: "/wowscly/threads-notes/#automation"
              },
              {
                id: "automation-stop",
                type: "article",
                title: "欄位對不上就停，不拿昨天的檔交差",
                summary: "格式變了要停在錯的那一欄，留下該看哪裡。不要悄悄交上一天的結果。",
                url: "/wowscly/enterprise-ai/#failure"
              }
            ]
          },
          {
            title: "自己的資料",
            items: [
              {
                id: "automation-mcp-read",
                type: "article",
                title: "信箱跟行事曆，MCP 先開讀取",
                summary: "個人資料先讓它讀、整理、起草。寫進日曆或寄出信件另開一關。",
                url: "",
                isNew: true
              },
              {
                id: "automation-numbers",
                type: "article",
                title: "問數字時，日期跟口徑一起講",
                summary: "昨天是哪個時區、算哪一種狀態，沒講清楚就先問，不要湊一個總數。",
                url: "/wowscly/enterprise-ai/#database"
              },
              {
                id: "automation-mcp-write",
                type: "article",
                title: "寫入跟刪除不要跟讀取同一把權限",
                summary: "讀得到，不代表可以改或刪。兩種權限分開，代理才不會順手清掉資料。",
                url: ""
              }
            ]
          },
          {
            title: "留言轉私訊",
            items: [
              {
                id: "automation-webhook",
                type: "article",
                title: "關鍵字留言從 Meta webhook 進來之後",
                summary: "先縮小到指定貼文、指定關鍵字。不是每則留言都進同一條自動回覆。",
                url: "",
                isNew: true
              },
              {
                id: "automation-dm",
                type: "article",
                title: "私訊確認送出，才公開回那則留言",
                summary: "公開先說已私訊、私訊其實沒出去，省下的時間要拿去收拾。",
                url: "/wowscly/enterprise-ai/#replies"
              },
              {
                id: "automation-once",
                type: "article",
                title: "同一個人不重送，狀態看不見就停",
                summary: "送出狀態不明就先停。不要因為沒看到回條，就再寄一次。",
                url: "/wowscly/enterprise-ai/#replies"
              }
            ]
          }
        ]
      },
      {
        id: "social",
        name: "社群經營",
        layout: "groups",
        intro: "Threads、IG、FB 一個人做。選題到發佈，走同一條產線。",
        groups: [
          {
            title: "一個人的內容產線",
            items: [
              {
                id: "social-factory",
                type: "article",
                title: "五站內容工廠：選題到已發佈",
                summary: "選題、撰稿、製卡或剪片、待發、已發佈。一題可以拆成三個平台的版本。",
                url: "https://portaly.cc/wowscly/product/uNETq841QB7fTtqxYHEd",
                isNew: true
              },
              {
                id: "social-carousel",
                type: "article",
                title: "一句話怎麼拆成 IG 輪播",
                summary: "先讓 Claude 拆每張要寫的字，再進模板截圖。版型跟發文分開，換版不用重做。",
                url: "https://www.threads.com/@wowscly/post/DWltK8zmMUN"
              },
              {
                id: "social-handbook",
                type: "article",
                title: "短影音手記：七步跟指令卡",
                summary: "出片的完整順序在手記裡。工具本身的安裝頁則在免費資源。",
                url: "https://portaly.cc/wowscly/product/9Hns9H9M4Bg2wyTkKNHk"
              }
            ]
          },
          {
            title: "人在哪裡",
            items: [
              {
                id: "social-threads",
                type: "article",
                title: "Threads @wowscly",
                summary: "工具實測跟創作筆記先發在這裡，再整理回這個站。",
                url: "https://www.threads.com/@wowscly"
              },
              {
                id: "social-ig",
                type: "article",
                title: "Instagram @wowscly",
                summary: "短影音跟輪播的成片在 IG。想看更新，從這個帳號開始。",
                url: "https://www.instagram.com/wowscly"
              },
              {
                id: "social-hub",
                type: "article",
                title: "作品散著放時，先收成一個入口",
                summary: "平台一多，別人不知道從哪看起。先收一小批要給人看的連結。",
                url: "/wowscly/threads-notes/#creator"
              }
            ]
          }
        ]
      },
      {
        id: "security",
        name: "資安小技巧",
        layout: "groups",
        intro: "代理可以起草。寄出、刪除、對到外網的開發機，先停下來。",
        groups: [
          {
            title: "先核准再動作",
            items: [
              {
                id: "security-approve",
                type: "article",
                title: "寄信、發文、刪檔，預設先停",
                summary: "起草跟送出拆開。沒有你這一下點頭，代理不該把東西送走或刪掉。",
                url: ""
              },
              {
                id: "security-dm",
                type: "article",
                title: "公開說已私訊之前，先看到私訊真的出去",
                summary: "回條看不到就停。同一個人不要因為重試再收到一次。",
                url: "/wowscly/enterprise-ai/#replies"
              },
              {
                id: "security-irreversible",
                type: "article",
                title: "會把訊息或錢送出去的步驟，留下人工",
                summary: "錯了收不回來的動作，規則先寫死，或停在你確認的那一關。",
                url: "/wowscly/enterprise-ai/#skip"
              }
            ]
          },
          {
            title: "這台電腦",
            items: [
              {
                id: "security-vite",
                type: "article",
                title: "Vite 開發伺服器不要對到外網",
                summary: "它預設只聽自己電腦。用 --host 打開又沒更新，專案裡的環境檔可能被讀走。上線改用建置後的靜態檔。",
                url: "",
                isNew: true
              },
              {
                id: "security-secrets",
                type: "article",
                title: "金鑰不要貼進對話，也不要交進倉庫",
                summary: "權杖、密碼、環境檔留在本機。對話跟版本紀錄都不要出現那一行。",
                url: ""
              },
              {
                id: "security-mcp",
                type: "article",
                title: "MCP 的寫入權限不要跟讀取綁在一起",
                summary: "讀信、讀行事曆可以先開。能寄信、能刪資料的連接另外核准。",
                url: ""
              }
            ]
          }
        ]
      },
      {
        id: "downloads",
        name: "下載區",
        layout: "groups",
        intro: "手記、安裝頁，跟 @wowscly 的公開入口，都收在這裡。",
        groups: [
          {
            title: "手記",
            items: [
              {
                id: "downloads-handbook",
                type: "article",
                title: "用 AI 剪輯短影音",
                summary: "七個步驟跟指令卡。素材一路到輸出，照著手記做完一支。",
                url: "https://portaly.cc/wowscly/product/9Hns9H9M4Bg2wyTkKNHk"
              },
              {
                id: "downloads-factory",
                type: "article",
                title: "AI 自動化內容工廠",
                summary: "五站生產線：選題、撰稿、製卡或剪片、待發、已發佈。",
                url: "https://portaly.cc/wowscly/product/uNETq841QB7fTtqxYHEd",
                isNew: true
              }
            ]
          },
          {
            title: "工具跟安裝",
            items: [
              {
                id: "downloads-mografy",
                type: "article",
                title: "Mografy",
                summary: "用程式畫動畫的官方倉庫。剪片 skill 從這裡裝。",
                url: "https://github.com/mografy/mografy"
              },
              {
                id: "downloads-install",
                type: "article",
                title: "Claude Code 剪影片：安裝頁",
                summary: "Mografy、Remotion 怎麼裝、裝完怎麼確認，免費資源頁寫在這。",
                url: "/wowscly/claude-code-edit/"
              },
              {
                id: "downloads-remotion",
                type: "article",
                title: "Remotion skills",
                summary: "用 React 寫字幕跟轉場時，官方 skill 的倉庫。",
                url: "https://github.com/remotion-dev/skills"
              }
            ]
          },
          {
            title: "帳號",
            items: [
              {
                id: "downloads-threads",
                type: "article",
                title: "Threads @wowscly",
                summary: "筆記跟實測的原文。",
                url: "https://www.threads.com/@wowscly"
              },
              {
                id: "downloads-ig",
                type: "article",
                title: "Instagram @wowscly",
                summary: "短影音跟輪播的成片。",
                url: "https://www.instagram.com/wowscly"
              }
            ]
          }
        ]
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
